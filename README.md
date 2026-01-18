# Gameify - Cognitive Games Platform

A production-ready cognitive assessment practice platform built with React, Vite, Tailwind CSS, and Supabase.

## 🚀 Features

- **2 Cognitive Games**: Deductive Challenge & Inductive Challenge
- **Adaptive Difficulty**: Questions get harder as you improve
- **Timer-based Sessions**: 5, 10, or 20-minute practice sessions
- **Practice & Exam Modes**: Learn with explanations or test under pressure
- **Analytics Dashboard**: Track accuracy, streaks, and improvement trends
- **Session Resume**: Pick up where you left off if you refresh
- **Modern UI**: Dark theme with glassmorphism and smooth animations

## 📦 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router DOM v6
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Backend**: Node.js, Express
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth

## 🛠️ Setup Instructions

### 1. Clone and Install

```bash
# Install frontend dependencies
cd Gameify
npm install

# Install server dependencies
cd server
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Settings > API** and copy your project URL and anon key

### 3. Configure Environment Variables

```bash
# Frontend (.env)
cp .env.example .env
# Edit .env with your Supabase URL and anon key

# Server (server/.env)
cd server
cp .env.example .env
# Edit .env with your Supabase URL and service role key
```

### 4. Run the App

```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend (optional, for session API)
cd server
npm run dev
```

Visit `http://localhost:5173` to see the app!

## 🎮 Games

### Deductive Challenge
Find the missing piece in a 3x3 grid by analyzing patterns in shapes, colors, and positions.

### Inductive Challenge
Identify the next element in a sequence by recognizing numerical or visual patterns.

## 📁 Project Structure

```
Gameify/
├── src/
│   ├── components/
│   │   ├── analytics/    # Charts and stats cards
│   │   ├── games/        # Game components
│   │   ├── layout/       # Navbar, ProtectedRoute
│   │   ├── modals/       # Timer selection, instructions
│   │   └── ui/           # Reusable UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Supabase client
│   ├── pages/            # Route pages
│   └── stores/           # Zustand state stores
├── server/               # Express backend
└── supabase/            # Database schema
```

## 🔐 Row Level Security

All Supabase tables have RLS policies enabled:
- Users can only read/write their own data
- Game metadata is public (read-only)
- Questions are readable by authenticated users

## 📝 License

MIT
