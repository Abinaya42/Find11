import 'dotenv/config';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';

import { GameEngine } from './game/GameEngine';
import { setupSocketHandlers } from './socket/handlers';
import { createAuthRouter } from './routes/auth';
import { createRoomsRouter } from './routes/rooms';
import { createUsersRouter } from './routes/users';
import { createFeedbackRouter } from './routes/feedback';
import { getPublicSupabaseConfig } from './lib/supabase';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

const app = express();
const httpServer = createServer(app);

const allowedOrigins: Array<string> = [
  'https://find11-game.onrender.com',
  'https://find11-game-1.onrender.com',
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((u) => u.trim()).filter(Boolean)
    : []),
];

const isOriginAllowed = (origin?: string): boolean => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (origin === 'https://localhost' || origin === 'http://localhost') return true;
  if (origin.startsWith('http://localhost:')) return true;
  if (origin.startsWith('https://localhost:')) return true;
  if (origin.startsWith('http://127.0.0.1:')) return true;
  if (origin.startsWith('https://127.0.0.1:')) return true;
  if (origin.startsWith('capacitor://') || origin.startsWith('ionic://')) return true;
  if (origin.startsWith('http://192.168.')) return true;
  if (origin.startsWith('http://10.')) return true;
  if (origin.endsWith('.onrender.com')) return true;
  return false;
};

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

const engine = new GameEngine(io, prisma);
setupSocketHandlers(io, prisma, engine);

app.use('/api/auth', createAuthRouter(prisma));
app.use('/api/rooms', createRoomsRouter(prisma));
app.use('/api/users', createUsersRouter(prisma));
app.use('/api/feedback', createFeedbackRouter());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
});

const PORT = parseInt(process.env.PORT || '3001', 10);

async function ensureDatabaseSchema(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe('ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phoneNumber" TEXT;');
    await prisma.$executeRawUnsafe('ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "supabaseUid" TEXT;');
    await prisma.$executeRawUnsafe('CREATE UNIQUE INDEX IF NOT EXISTS "users_supabaseUid_key" ON "users"("supabaseUid");');
    await prisma.$executeRawUnsafe('ALTER TABLE "users" ALTER COLUMN "firebaseUid" DROP NOT NULL;');
  } catch (err) {
    console.warn('Could not auto-verify users schema columns:', err);
  }
}

ensureDatabaseSchema().finally(() => {
  const sbConfig = getPublicSupabaseConfig();
  if (sbConfig.configured) {
    console.log('✅ Supabase Auth configured:', sbConfig.supabaseUrl);
  } else {
    console.warn('⚠️ Supabase Auth not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env or Render Environment.');
  }

  httpServer.listen(PORT, () => {
    console.log(`🚀 Guess 11 server running on port ${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health`);
  });
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export { app, io, prisma };