import { Request, Response, NextFunction } from 'express';
import { verifySupabaseAccessToken } from '../lib/supabase';

export interface AuthRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    username?: string;
  };
}

export const verifySupabaseToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization header.' });
    return;
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decoded = await verifySupabaseAccessToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      username: decoded.username,
    };
    next();
  } catch (error: any) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
};
