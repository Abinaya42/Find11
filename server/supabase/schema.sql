-- Find 11 — Supabase PostgreSQL Schema, RLS Policies & Migration Script
-- Run this in Supabase Dashboard -> SQL Editor for a fresh database or existing PostgreSQL migration.

-- 1. Safe incremental migration on existing PostgreSQL databases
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

-- 2. Enum types (idempotent for PostgreSQL / Supabase)
DO $$ BEGIN
  CREATE TYPE "RoomStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'FINISHED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "GameStatus" AS ENUM ('WAITING', 'IN_PROGRESS', 'FINISHED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "RoundStatus" AS ENUM ('WAITING', 'WORD_SELECTION', 'IN_PROGRESS', 'FINISHED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 3. Tables matching server/prisma/schema.prisma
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
  "startedAt" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3),
  "firstHintAt" TIMESTAMP(3),
  "secondHintAt" TIMESTAMP(3)
);

CREATE TABLE IF NOT EXISTS "guesses" (
  "id" TEXT PRIMARY KEY,
  "roundId" TEXT NOT NULL REFERENCES "rounds"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "users"("id"),
  "text" TEXT NOT NULL,
  "isCorrect" BOOLEAN NOT NULL DEFAULT false,
  "points" INTEGER NOT NULL DEFAULT 0,
  "rank" INTEGER NOT NULL DEFAULT 0,
  "guessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("roundId", "userId")
);

CREATE TABLE IF NOT EXISTS "player_scores" (
  "id" TEXT PRIMARY KEY,
  "gameId" TEXT NOT NULL REFERENCES "games"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "users"("id"),
  "totalPoints" INTEGER NOT NULL DEFAULT 0,
  UNIQUE ("gameId", "userId")
);

CREATE TABLE IF NOT EXISTS "draw_strokes" (
  "id" TEXT PRIMARY KEY,
  "roundId" TEXT NOT NULL REFERENCES "rounds"("id") ON DELETE CASCADE,
  "data" JSONB NOT NULL,
  "strokeIndex" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Helpful indexes
CREATE INDEX IF NOT EXISTS "rooms_status_idx" ON "rooms"("status");
CREATE INDEX IF NOT EXISTS "room_players_roomId_idx" ON "room_players"("roomId");
CREATE INDEX IF NOT EXISTS "rounds_gameId_idx" ON "rounds"("gameId");
CREATE INDEX IF NOT EXISTS "draw_strokes_roundId_idx" ON "draw_strokes"("roundId");

-- 5. Row Level Security (RLS)
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "rooms" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "room_players" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "games" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "rounds" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "guesses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "player_scores" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "draw_strokes" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_read_authenticated" ON "users";
CREATE POLICY "users_read_authenticated" ON "users"
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "users_update_own" ON "users";
CREATE POLICY "users_update_own" ON "users"
  FOR UPDATE TO authenticated
  USING ("supabaseUid" = auth.uid()::text)
  WITH CHECK ("supabaseUid" = auth.uid()::text);

DROP POLICY IF EXISTS "rooms_read_authenticated" ON "rooms";
CREATE POLICY "rooms_read_authenticated" ON "rooms"
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "room_players_read_authenticated" ON "room_players";
CREATE POLICY "room_players_read_authenticated" ON "room_players"
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "games_read_authenticated" ON "games";
CREATE POLICY "games_read_authenticated" ON "games"
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "player_scores_read_authenticated" ON "player_scores";
CREATE POLICY "player_scores_read_authenticated" ON "player_scores"
  FOR SELECT TO authenticated
  USING (true);
