import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()

/**
 * GET /api/sessions/active
 * Check for active (incomplete) session for a user
 * Query params: userId
 */
router.get('/active', async (req, res, next) => {
    try {
        const { userId } = req.query

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' })
        }

        const { data, error } = await supabase
            .from('attempts')
            .select('*, games(*)')
            .eq('user_id', userId)
            .eq('is_completed', false)
            .order('started_at', { ascending: false })
            .limit(1)
            .single()

        if (error && error.code !== 'PGRST116') {
            throw error
        }

        res.json(data || null)
    } catch (error) {
        next(error)
    }
})

/**
 * POST /api/sessions/save
 * Save session state for resume functionality
 * Body: { attemptId, sessionData }
 */
router.post('/save', async (req, res, next) => {
    try {
        const { attemptId, sessionData } = req.body

        if (!attemptId) {
            return res.status(400).json({ error: 'attemptId is required' })
        }

        const { data, error } = await supabase
            .from('attempts')
            .update({
                session_data: {
                    ...sessionData,
                    savedAt: Date.now()
                }
            })
            .eq('id', attemptId)
            .select()
            .single()

        if (error) throw error

        res.json(data)
    } catch (error) {
        next(error)
    }
})

/**
 * POST /api/sessions/resume
 * Resume a saved session
 * Body: { attemptId }
 */
router.post('/resume', async (req, res, next) => {
    try {
        const { attemptId } = req.body

        if (!attemptId) {
            return res.status(400).json({ error: 'attemptId is required' })
        }

        const { data, error } = await supabase
            .from('attempts')
            .select('*, games(*)')
            .eq('id', attemptId)
            .single()

        if (error) throw error

        if (!data) {
            return res.status(404).json({ error: 'Session not found' })
        }

        if (data.is_completed) {
            return res.status(400).json({ error: 'Session already completed' })
        }

        res.json({
            session: data,
            resumeData: data.session_data
        })
    } catch (error) {
        next(error)
    }
})

/**
 * POST /api/sessions/complete
 * Mark a session as complete and calculate final stats
 * Body: { attemptId, stats }
 */
router.post('/complete', async (req, res, next) => {
    try {
        const { attemptId, stats } = req.body

        if (!attemptId) {
            return res.status(400).json({ error: 'attemptId is required' })
        }

        const { data, error } = await supabase
            .from('attempts')
            .update({
                total_questions: stats?.totalQuestions || 0,
                correct_answers: stats?.correctAnswers || 0,
                wrong_answers: stats?.wrongAnswers || 0,
                accuracy: stats?.accuracy || 0,
                avg_response_time: stats?.avgResponseTime || 0,
                score: stats?.score || 0,
                difficulty_reached: stats?.difficultyReached || 'easy',
                question_history: stats?.questionHistory || [],
                completed_at: new Date().toISOString(),
                is_completed: true
            })
            .eq('id', attemptId)
            .select()
            .single()

        if (error) throw error

        res.json(data)
    } catch (error) {
        next(error)
    }
})

/**
 * GET /api/sessions/history
 * Get session history for a user
 * Query params: userId, limit, offset
 */
router.get('/history', async (req, res, next) => {
    try {
        const { userId, limit = 10, offset = 0 } = req.query

        if (!userId) {
            return res.status(400).json({ error: 'userId is required' })
        }

        const { data, error, count } = await supabase
            .from('attempts')
            .select('*, games(*)', { count: 'exact' })
            .eq('user_id', userId)
            .eq('is_completed', true)
            .order('completed_at', { ascending: false })
            .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1)

        if (error) throw error

        res.json({
            sessions: data,
            total: count,
            limit: parseInt(limit),
            offset: parseInt(offset)
        })
    } catch (error) {
        next(error)
    }
})

export default router
