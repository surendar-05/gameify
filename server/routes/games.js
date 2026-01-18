import express from 'express'
import { supabase } from '../lib/supabase.js'

const router = express.Router()

/**
 * GET /api/games
 * Fetch all active games
 */
router.get('/', async (req, res, next) => {
    try {
        const { data, error } = await supabase
            .from('games')
            .select('*')
            .eq('is_active', true)
            .order('sort_order')

        if (error) throw error

        res.json(data)
    } catch (error) {
        next(error)
    }
})

/**
 * GET /api/games/:id
 * Fetch a single game by ID
 */
router.get('/:id', async (req, res, next) => {
    try {
        const { id } = req.params

        const { data, error } = await supabase
            .from('games')
            .select('*')
            .eq('id', id)
            .single()

        if (error) throw error

        res.json(data)
    } catch (error) {
        next(error)
    }
})

/**
 * GET /api/games/:id/questions
 * Fetch random questions for a game
 * Query params: difficulty, limit
 */
router.get('/:id/questions', async (req, res, next) => {
    try {
        const { id } = req.params
        const { difficulty = 'easy', limit = 10 } = req.query

        const { data, error } = await supabase
            .from('questions')
            .select('*')
            .eq('game_id', id)
            .eq('difficulty', difficulty)
            .limit(parseInt(limit))

        if (error) throw error

        // Shuffle questions for randomization
        const shuffled = data.sort(() => Math.random() - 0.5)

        // Remove correct_answer from response (client shouldn't see it)
        const sanitized = shuffled.map(q => ({
            ...q,
            correct_answer: undefined
        }))

        res.json(sanitized)
    } catch (error) {
        next(error)
    }
})

/**
 * POST /api/games/:id/validate
 * Validate an answer for a question
 * Body: { questionId, answer }
 */
router.post('/:id/validate', async (req, res, next) => {
    try {
        const { questionId, answer } = req.body

        if (!questionId || !answer) {
            return res.status(400).json({ error: 'questionId and answer are required' })
        }

        const { data: question, error } = await supabase
            .from('questions')
            .select('correct_answer, explanation')
            .eq('id', questionId)
            .single()

        if (error) throw error

        const isCorrect = question.correct_answer === answer

        res.json({
            isCorrect,
            correctAnswer: question.correct_answer,
            explanation: question.explanation
        })
    } catch (error) {
        next(error)
    }
})

/**
 * POST /api/games/generate-question
 * Generate a dynamic question for a game type
 * This is an advanced feature for truly random questions
 */
router.post('/generate-question', async (req, res, next) => {
    try {
        const { gameSlug, difficulty } = req.body

        // Generate question based on game type
        let question

        switch (gameSlug) {
            case 'deductive-challenge':
                question = generateDeductiveQuestion(difficulty)
                break
            case 'inductive-challenge':
                question = generateInductiveQuestion(difficulty)
                break
            default:
                return res.status(400).json({ error: 'Invalid game type' })
        }

        res.json(question)
    } catch (error) {
        next(error)
    }
})

// Question generation helpers
function generateDeductiveQuestion(difficulty) {
    const shapes = ['circle', 'square', 'triangle']
    const colors = ['blue', 'red', 'green']

    // Simple pattern: same shape per row, same color per column
    const grid = []
    for (let row = 0; row < 3; row++) {
        const gridRow = []
        for (let col = 0; col < 3; col++) {
            if (row === 2 && col === 2) {
                gridRow.push('?')
            } else {
                gridRow.push(`${shapes[row]}-${colors[col]}`)
            }
        }
        grid.push(gridRow)
    }

    const correctAnswer = `${shapes[2]}-${colors[2]}`

    // Generate wrong options
    const wrongOptions = [
        `${shapes[0]}-${colors[2]}`,
        `${shapes[2]}-${colors[0]}`,
        `${shapes[1]}-${colors[1]}`
    ]

    const options = [correctAnswer, ...wrongOptions].sort(() => Math.random() - 0.5)

    return {
        question_data: { grid, options },
        correct_answer: correctAnswer,
        difficulty
    }
}

function generateInductiveQuestion(difficulty) {
    // Generate number sequence
    const startNum = Math.floor(Math.random() * 10) + 1
    const increment = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 5

    const sequence = []
    for (let i = 0; i < 5; i++) {
        if (i === 4) {
            sequence.push('?')
        } else {
            sequence.push(String(startNum + i * increment))
        }
    }

    const correctAnswer = String(startNum + 4 * increment)

    // Generate wrong options
    const wrongOptions = [
        String(startNum + 4 * increment + 1),
        String(startNum + 4 * increment - 1),
        String(startNum + 3 * increment)
    ]

    const options = [correctAnswer, ...wrongOptions].sort(() => Math.random() - 0.5)

    return {
        question_data: { sequence, options },
        correct_answer: correctAnswer,
        difficulty
    }
}

export default router
