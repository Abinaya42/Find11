-- Find 11 — Supabase PostgreSQL Schema & Firebase Migration Script
-- Run this in the Supabase Dashboard -> SQL Editor if initializing a fresh Supabase database,
-- or migrating an existing PostgreSQL database away from Firebase Auth.

-- 1. If migrating an existing DB that had firebaseUid as NOT NULL:
ALTER TABLE IF EXISTS "users" ADD COLUMN IF NOT EXISTS "supabaseUid" TEXT;
ALTER TABLE IF EXISTS "users" ADD COLUMN IF NOT EXISTS "phoneNumber" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "users_supabaseUid_key" ON "users"("supabaseUid");

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'firebaseUid'
  ) THEN
    ALTER TABLE "users" ALTER COLUMN "firebaseUid" DROP NOT NULL;
  END IF;
END $$;

-- 2. Full schema definition (matches server/prisma/schema.prisma for fresh Supabase projects)
CREATE TYPE IF NOT EXISTS "RoomStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'FINISHED');
CREATE TYPE IF NOT EXISTS "GameStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'FINISHED');
CREATE TYPE IF NOT EXISTS "RoundStatus" AS ENUM ('WAITING', 'WORD_SELECTION', 'IN_PROGRESS', 'FINISHED');

CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT PRIMARY KEY,
  "supabaseUid" TEXT UNIQUE,
  "firebaseUid" TEXT UNIQUE,
  "email" TEXT NOT NULL UNIQUE,
  "username" TEXT NOT NULL,
  "phoneNumber" TEXT,
  "avatar" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "rooms" (
  "id" TEXT PRIMARY KEY,
  "code" TEXT NOT NULL UNIQUE,
  "hostId" TEXT NOT NULL REFERENCES "users"("id"),
  "status" "RoomStatus" NOT NULL DEFAULT 'WAITING',
  "maxPlayers" INTEGER NOT NULL DEFAULT 11,
  "inviteLink" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "room_players" (
  "id" TEXT PRIMARY KEY,
  "roomId" TEXT NOT NULL REFERENCES "rooms"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "users"("id"),
  "isReady" BOOLEAN NOT NULL DEFAULT false,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("roomId", "userId")
);

CREATE TABLE IF NOT EXISTS "games" (
  "id" TEXT PRIMARY KEY,
  "roomId" TEXT NOT NULL UNIQUE REFERENCES "rooms"("id"),
  "currentRound" INTEGER NOT NULL DEFAULT 0,
  "totalRounds" INTEGER NOT NULL DEFAULT 11,
  "status" "GameStatus" NOT NULL DEFAULT 'WAITING',
  "startedAt" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS "rounds" (
  "id" TEXT PRIMARY KEY,
  "gameId" TEXT NOT NULL REFERENCES "games"("id") ON DELETE CASCADE,
  "roundNumber" INTEGER NOT NULL,
  "artistId" TEXT NOT NULL REFERENCES "users"("id"),
  "word" TEXT NOT NULL,
  "status" "RoundStatus" NOT NULL DEFAULT 'WAITING',
  "strokes" JSONB NOT NULL DEFAULT '[]',
  "startedAt" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS "guesses" (
  "id" TEXT PRIMARY KEY,
  "roundId" TEXT NOT NULL REFERENCES "rounds"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "users"("id"),
  "text" TEXT NOT NULL,
  "isCorrect" BOOLEAN NOT NULL DEFAULT false,
  "points" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "player_scores" (
  "id" TEXT PRIMARY KEY,
  "gameId" TEXT NOT NULL REFERENCES "games"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "users"("id"),
  "totalPoints" INTEGER NOT NULL DEFAULT 0,
  UNIQUE ("gameId", "userId")
);
