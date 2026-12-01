import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { verifySupabaseToken, AuthRequest } from '../middleware/auth';
import { findOrLinkPrismaUser, getPublicSupabaseConfig } from '../lib/supabase';

export function createAuthRouter(prisma: PrismaClient): Router {
  const router = Router();

  // GET /api/auth/config — public Supabase client config (URL + anon key only)
  router.get('/config', (_req, res: Response): void => {
    res.json(getPublicSupabaseConfig());
  });

  // POST /api/auth/verify — verify Supabase access token and upsert user
  router.post('/verify', verifySupabaseToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { uid, email, username: tokenUsername } = req.user!;
      const { username } = req.body;

      const resolvedUsername =
        (typeof username === 'string' && username.trim()) ||
        tokenUsername ||
        email?.split('@')[0] ||
        'Player';

      const existing = await findOrLinkPrismaUser(prisma, uid, email);

      const user = existing
        ? await prisma.user.update({
            where: { id: existing.id },
            data: {
              supabaseUid: uid,
              ...(email ? { email } : {}),
            },
          })
        : await prisma.user.create({
            data: {
              supabaseUid: uid,
              email: email || `${uid}@supabase.local`,
              username: resolvedUsername,
            },
          });

      res.json({ user });
    } catch (error: any) {
      console.error('Auth verify error:', error);
      res.status(500).json({ error: 'Failed to authenticate user.' });
    }
  });

  // POST /api/auth/update-profile
  router.post('/update-profile', verifySupabaseToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { uid, email } = req.user!;
      const { username, phoneNumber } = req.body;

      const updateData: { username?: string; phoneNumber?: string | null } = {};

      if (username !== undefined) {
        const cleanUsername = typeof username === 'string' ? username.trim() : '';
        if (!cleanUsername || cleanUsername.length < 3 || cleanUsername.length > 20) {
          res.status(400).json({ error: 'Username must be between 3 and 20 characters.' });
          return;
        }
        updateData.username = cleanUsername;
      }

      if (phoneNumber !== undefined) {
        const cleanPhone = typeof phoneNumber === 'string' ? phoneNumber.trim() : '';
        if (cleanPhone === '') {
          updateData.phoneNumber = null;
        } else {
          const digits = cleanPhone.replace(/\D/g, '');
          if (!/^[+]?[\d\s()-]{7,20}$/.test(cleanPhone) || digits.length < 7 || digits.length > 15) {
            res.status(400).json({ error: 'Enter a valid phone number (7 to 15 digits).' });
            return;
          }
          updateData.phoneNumber = cleanPhone;
        }
      }

      if (Object.keys(updateData).length === 0) {
        res.status(400).json({ error: 'No profile fields provided to update.' });
        return;
      }

      const existing = await findOrLinkPrismaUser(prisma, uid, email);
      if (!existing) {
        res.status(404).json({ error: 'User profile not found.' });
        return;
      }

      const user = await prisma.user.update({
        where: { id: existing.id },
        data: updateData,
      });

      res.json({ user });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  return router;
}
