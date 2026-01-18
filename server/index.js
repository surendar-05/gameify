import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import gamesRouter from './routes/games.js'
import sessionsRouter from './routes/sessions.js'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}))
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Routes
app.use('/api/games', gamesRouter)
app.use('/api/sessions', sessionsRouter)

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err)
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error'
    })
})

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' })
})

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Gameify server running on port ${PORT}`)
})
