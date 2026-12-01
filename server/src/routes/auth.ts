import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import admin from 'firebase-admin';
import { verifyFirebaseToken, AuthRequest } from '../middleware/auth';

export function createAuthRouter(prisma: PrismaClient): Router {
  const router = Router();

  // POST /api/auth/verify — verify Firebase token and upsert user
  router.post('/verify', verifyFirebaseToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { uid, email } = req.user!;
      const { username } = req.body;

      // Get Firebase user for display name
      const firebaseUser = await admin.auth().getUser(uid);
      const resolvedUsername = username || firebaseUser.displayName || email?.split('@')[0] || 'Player';

      const user = await prisma.user.upsert({
        where: { firebaseUid: uid },
        create: {
          firebaseUid: uid,
          email: email || firebaseUser.email || '',
          username: resolvedUsername,
        },
        update: {
          email: email || firebaseUser.email || '',
        },
      });

      res.json({ user });
    } catch (error: any) {
      console.error('Auth verify error:', error);
      res.status(500).json({ error: 'Failed to authenticate user.' });
    }
  });

  // POST /api/auth/update-profile
  router.post('/update-profile', verifyFirebaseToken, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { uid } = req.user!;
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

      const user = await prisma.user.update({
        where: { firebaseUid: uid },
        data: updateData,
      });

      res.json({ user });
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  return router;
}
