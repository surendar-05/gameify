-- ============================================
-- GAMEIFY - Cognitive Games Platform
-- Supabase Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- Extends Supabase auth.users with additional user data
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  daily_streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  total_games_played INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- GAMES TABLE
-- Stores game metadata
-- ============================================
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  short_description TEXT,
  icon TEXT,
  instructions TEXT,
  difficulty_levels TEXT[] DEFAULT ARRAY['easy', 'medium', 'hard'],
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Games are public (no RLS needed for SELECT)
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Games are viewable by everyone" ON games
  FOR SELECT TO authenticated USING (true);

-- Insert default games
INSERT INTO games (slug, name, description, short_description, icon, instructions, sort_order) VALUES
(
  'deductive-challenge',
  'Deductive Challenge',
  'Test your logical reasoning by identifying missing elements in patterns. Analyze shape, color, and position relationships to find the correct answer.',
  'Find the missing piece in pattern grids',
  '🧩',
  'You will see a 3x3 grid with one missing piece. Analyze the patterns in rows and columns - look for relationships between shapes, colors, and positions. Select the option that correctly completes the pattern. Questions get progressively harder!',
  1
),
(
  'inductive-challenge',
  'Inductive Challenge',
  'Identify the next element in a sequence by recognizing underlying patterns. Great for testing abstract reasoning and pattern recognition skills.',
  'Predict the next element in sequences',
  '🔢',
  'You will see a sequence of shapes, numbers, or symbols. Identify the pattern and select what comes next. Look for transformations like rotation, scaling, color changes, or mathematical progressions. Difficulty increases as you progress!',
  2
);

-- ============================================
-- QUESTIONS TABLE
-- Stores questions for each game
-- ============================================
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_data JSONB NOT NULL,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Questions are readable by authenticated users
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Questions are viewable by authenticated users" ON questions
  FOR SELECT TO authenticated USING (true);

-- Create index for efficient querying
CREATE INDEX idx_questions_game_difficulty ON questions(game_id, difficulty);

-- ============================================
-- ATTEMPTS TABLE
-- Stores each game attempt by users
-- ============================================
CREATE TABLE attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  mode TEXT CHECK (mode IN ('practice', 'exam')) DEFAULT 'practice',
  timer_duration INTEGER NOT NULL, -- in seconds
  total_questions INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  wrong_answers INTEGER DEFAULT 0,
  accuracy DECIMAL(5,2) DEFAULT 0,
  avg_response_time DECIMAL(10,2) DEFAULT 0, -- in milliseconds
  score INTEGER DEFAULT 0,
  difficulty_reached TEXT DEFAULT 'easy',
  question_history JSONB DEFAULT '[]'::jsonb,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  is_completed BOOLEAN DEFAULT false,
  session_data JSONB DEFAULT '{}'::jsonb -- For resume functionality
);

-- Enable RLS
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;

-- Users can only see their own attempts
CREATE POLICY "Users can view own attempts" ON attempts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own attempts" ON attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own attempts" ON attempts
  FOR UPDATE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_attempts_user_game ON attempts(user_id, game_id);
CREATE INDEX idx_attempts_user_completed ON attempts(user_id, is_completed);

-- ============================================
-- USER_GAME_META TABLE
-- Tracks user-specific game metadata (instructions shown, etc.)
-- ============================================
CREATE TABLE user_game_meta (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  instructions_shown BOOLEAN DEFAULT false,
  best_score INTEGER DEFAULT 0,
  best_accuracy DECIMAL(5,2) DEFAULT 0,
  total_attempts INTEGER DEFAULT 0,
  total_time_played INTEGER DEFAULT 0, -- in seconds
  last_played_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, game_id)
);

-- Enable RLS
ALTER TABLE user_game_meta ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own game meta" ON user_game_meta
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own game meta" ON user_game_meta
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own game meta" ON user_game_meta
  FOR UPDATE USING (auth.uid() = user_id);

-- Create index
CREATE INDEX idx_user_game_meta_user ON user_game_meta(user_id);

-- ============================================
-- SAMPLE QUESTIONS
-- Adding some initial questions for each game
-- ============================================

-- Get game IDs (will be used in inserts)
-- Note: Run after games are inserted

-- Deductive Challenge Questions (Easy)
INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'easy',
  '{
    "grid": [
      ["circle-blue", "circle-red", "circle-green"],
      ["square-blue", "square-red", "square-green"],
      ["triangle-blue", "triangle-red", "?"]
    ],
    "options": ["triangle-green", "triangle-blue", "circle-green", "square-green"]
  }'::jsonb,
  'triangle-green',
  'Each row has the same shape, each column has the same color. Row 3 has triangles, column 3 has green.'
FROM games g WHERE g.slug = 'deductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'easy',
  '{
    "grid": [
      ["1", "2", "3"],
      ["4", "5", "6"],
      ["7", "8", "?"]
    ],
    "options": ["9", "10", "7", "6"]
  }'::jsonb,
  '9',
  'Simple counting sequence from 1-9 in a grid.'
FROM games g WHERE g.slug = 'deductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'easy',
  '{
    "grid": [
      ["star-yellow", "star-yellow", "star-yellow"],
      ["heart-red", "heart-red", "heart-red"],
      ["diamond-blue", "diamond-blue", "?"]
    ],
    "options": ["diamond-blue", "heart-blue", "star-blue", "diamond-red"]
  }'::jsonb,
  'diamond-blue',
  'Each row has the same shape and color repeated.'
FROM games g WHERE g.slug = 'deductive-challenge';

-- Deductive Challenge Questions (Medium)
INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'medium',
  '{
    "grid": [
      ["circle-small-blue", "circle-medium-blue", "circle-large-blue"],
      ["square-small-red", "square-medium-red", "square-large-red"],
      ["triangle-small-green", "triangle-medium-green", "?"]
    ],
    "options": ["triangle-large-green", "triangle-small-green", "circle-large-green", "square-large-green"]
  }'::jsonb,
  'triangle-large-green',
  'Pattern: same shape and color per row, size increases left to right.'
FROM games g WHERE g.slug = 'deductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'medium',
  '{
    "grid": [
      ["2", "4", "6"],
      ["3", "6", "9"],
      ["4", "8", "?"]
    ],
    "options": ["12", "10", "16", "14"]
  }'::jsonb,
  '12',
  'Each row shows multiples: row 1 is 2x, row 2 is 3x, row 3 is 4x (1, 2, 3).'
FROM games g WHERE g.slug = 'deductive-challenge';

-- Deductive Challenge Questions (Hard)
INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'hard',
  '{
    "grid": [
      ["circle-filled-0", "circle-filled-90", "circle-filled-180"],
      ["square-filled-0", "square-filled-90", "square-filled-180"],
      ["triangle-filled-0", "?", "triangle-filled-180"]
    ],
    "options": ["triangle-filled-90", "triangle-filled-270", "square-filled-90", "circle-filled-90"]
  }'::jsonb,
  'triangle-filled-90',
  'Each shape rotates 90 degrees across columns. Row 3 needs 90-degree rotation.'
FROM games g WHERE g.slug = 'deductive-challenge';

-- Inductive Challenge Questions (Easy)
INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'easy',
  '{
    "sequence": ["2", "4", "6", "8", "?"],
    "options": ["10", "9", "12", "6"]
  }'::jsonb,
  '10',
  'Simple arithmetic sequence: adding 2 each time.'
FROM games g WHERE g.slug = 'inductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'easy',
  '{
    "sequence": ["A", "B", "C", "D", "?"],
    "options": ["E", "F", "A", "Z"]
  }'::jsonb,
  'E',
  'Alphabetical sequence.'
FROM games g WHERE g.slug = 'inductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'easy',
  '{
    "sequence": ["circle", "circle", "square", "circle", "circle", "?"],
    "options": ["square", "circle", "triangle", "pentagon"]
  }'::jsonb,
  'square',
  'Pattern repeats: circle, circle, square.'
FROM games g WHERE g.slug = 'inductive-challenge';

-- Inductive Challenge Questions (Medium)
INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'medium',
  '{
    "sequence": ["1", "1", "2", "3", "5", "?"],
    "options": ["8", "6", "7", "9"]
  }'::jsonb,
  '8',
  'Fibonacci sequence: each number is the sum of the two preceding ones.'
FROM games g WHERE g.slug = 'inductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'medium',
  '{
    "sequence": ["1", "4", "9", "16", "?"],
    "options": ["25", "20", "24", "36"]
  }'::jsonb,
  '25',
  'Square numbers: 1², 2², 3², 4², 5².'
FROM games g WHERE g.slug = 'inductive-challenge';

-- Inductive Challenge Questions (Hard)
INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'hard',
  '{
    "sequence": ["2", "6", "12", "20", "30", "?"],
    "options": ["42", "40", "36", "44"]
  }'::jsonb,
  '42',
  'Pattern: n(n+1) where n goes 1,2,3,4,5,6. So 6×7=42.'
FROM games g WHERE g.slug = 'inductive-challenge';

INSERT INTO questions (game_id, difficulty, question_data, correct_answer, explanation)
SELECT 
  g.id,
  'hard',
  '{
    "sequence": ["3", "5", "9", "17", "33", "?"],
    "options": ["65", "49", "57", "64"]
  }'::jsonb,
  '65',
  'Each term: (previous × 2) - 1. So 33×2-1=65.'
FROM games g WHERE g.slug = 'inductive-challenge';

-- ============================================
-- Helper function to update user stats
-- ============================================
CREATE OR REPLACE FUNCTION update_user_game_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update user_game_meta when attempt is completed
  IF NEW.is_completed = true AND OLD.is_completed = false THEN
    INSERT INTO user_game_meta (user_id, game_id, best_score, best_accuracy, total_attempts, total_time_played, last_played_at)
    VALUES (NEW.user_id, NEW.game_id, NEW.score, NEW.accuracy, 1, NEW.timer_duration, NOW())
    ON CONFLICT (user_id, game_id) DO UPDATE SET
      best_score = GREATEST(user_game_meta.best_score, NEW.score),
      best_accuracy = GREATEST(user_game_meta.best_accuracy, NEW.accuracy),
      total_attempts = user_game_meta.total_attempts + 1,
      total_time_played = user_game_meta.total_time_played + NEW.timer_duration,
      last_played_at = NOW(),
      updated_at = NOW();
    
    -- Update profile stats
    UPDATE profiles SET
      total_games_played = total_games_played + 1,
      last_activity_date = CURRENT_DATE,
      daily_streak = CASE 
        WHEN last_activity_date = CURRENT_DATE - INTERVAL '1 day' THEN daily_streak + 1
        WHEN last_activity_date = CURRENT_DATE THEN daily_streak
        ELSE 1
      END,
      updated_at = NOW()
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_attempt_completed
  AFTER UPDATE ON attempts
  FOR EACH ROW EXECUTE FUNCTION update_user_game_stats();
