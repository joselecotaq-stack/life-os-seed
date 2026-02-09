-- Data Persistence Migration for Life OS
-- Run this in Supabase SQL Editor
-- ============================================
-- 1. Chat Conversations Table
-- ============================================
CREATE TABLE IF NOT EXISTS chat_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT '33cd079b-fec6-451a-af8d-a82dd060832c',
    persona_id TEXT NOT NULL,
    messages JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_chat_user_persona ON chat_conversations(user_id, persona_id);
-- ============================================
-- 2. Saved Tips Table
-- ============================================
CREATE TABLE IF NOT EXISTS saved_tips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT '33cd079b-fec6-451a-af8d-a82dd060832c',
    persona_id TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tips_user ON saved_tips(user_id);
-- ============================================
-- 3. Journal Entries Table
-- ============================================
CREATE TABLE IF NOT EXISTS journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT '33cd079b-fec6-451a-af8d-a82dd060832c',
    entry_type TEXT NOT NULL DEFAULT 'daily',
    title TEXT,
    content TEXT NOT NULL,
    mood INTEGER CHECK (
        mood >= 1
        AND mood <= 10
    ),
    tags TEXT [],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_journal_user_date ON journal_entries(user_id, created_at DESC);
-- ============================================
-- 4. Enable Row Level Security
-- ============================================
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
-- Allow all operations for now (single user mode)
CREATE POLICY "Allow all for chat_conversations" ON chat_conversations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for saved_tips" ON saved_tips FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for journal_entries" ON journal_entries FOR ALL USING (true) WITH CHECK (true);