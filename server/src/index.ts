import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';
import admin from 'firebase-admin';

import { GameEngine } from './game/GameEngine';
import { setupSocketHandlers } from './socket/handlers';
import { createAuthRouter } from './routes/auth';
import { createRoomsRouter } from './routes/rooms';
import { createUsersRouter } from './routes/users';
import { createFeedbackRouter } from './routes/feedback';

import fs from 'fs';
import path from 'path';

let credential: admin.credential.Credential | undefined;

if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  const parsedServiceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  credential = admin.credential.cert(parsedServiceAccount);
} else if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
  const decodedJson = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
  credential = admin.credential.cert(JSON.parse(decodedJson));
} else {
  const possiblePaths = [
    path.resolve(__dirname, '..', 'serviceAccountKey.json'),
    path.resolve(__dirname, 'serviceAccountKey.json'),
    path.resolve(process.cwd(), 'serviceAccountKey.json'),
    path.resolve(process.cwd(), 'server', 'serviceAccountKey.json'),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const localServiceAccount = require(p);
      credential = admin.credential.cert(localServiceAccount);
      break;
    }
  }
}

if (!credential) {
  throw new Error('No Firebase service account credential found.');
}

admin.initializeApp({
  credential,
});

console.log('✅ Firebase Admin initialized');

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

async function ensureUserPhoneColumn(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe('ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phoneNumber" TEXT;');
  } catch (err) {
    console.warn('Could not auto-verify users.phoneNumber column:', err);
  }
}

ensureUserPhoneColumn().finally(() => {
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