import { z } from 'zod'

/**
 * Zod Validation Schemas for Game Question Data
 * Provides runtime validation for question_data JSON from database
 */

// Shape codes used in games
const shapeCodeSchema = z.string().refine(
    (val) => val === '?' || /^[a-z]+(-[a-z]+)?(-[a-z]+)?$/i.test(val) || !isNaN(val),
    { message: 'Invalid shape code format' }
)

// ===========================================
// Deductive Challenge Schema
// ===========================================
export const deductiveQuestionSchema = z.object({
    grid: z.array(z.array(shapeCodeSchema)).min(2).max(6),
    options: z.array(shapeCodeSchema).min(2).max(8),
    correctAnswer: z.string().optional() // May be stored separately
})

// ===========================================
// Inductive Challenge Schema
// ===========================================
export const inductiveQuestionSchema = z.object({
    sequence: z.array(z.string()).min(2).max(12),
    options: z.array(z.string()).min(2).max(8)
})

// ===========================================
// Switch Challenge Schema
// ===========================================
const switchCodeSchema = z.string().regex(/^\d{4}$/, 'Switch code must be 4 digits')

const switchNodeSchema = z.object({
    code: switchCodeSchema,
    path: z.enum(['left', 'center', 'right', 'top', 'bottom']).optional()
})

export const switchQuestionSchema = z.object({
    startSequence: z.array(z.string()).length(4),
    switches: z.array(switchNodeSchema).min(1).max(6),
    targetSequence: z.array(z.string()).length(4),
    options: z.array(z.array(z.string())).min(2).max(4), // Each option is a path of switch codes
    correctPath: z.array(switchCodeSchema).optional()
})

// ===========================================
// Validation Utility
// ===========================================

/**
 * Validates question data against the appropriate schema
 * @param {string} gameType - 'deductive-challenge' | 'inductive-challenge' | 'switch-challenge'
 * @param {object} data - The question_data to validate
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
export const validateQuestionData = (gameType, data) => {
    try {
        let schema

        switch (gameType) {
            case 'deductive-challenge':
                schema = deductiveQuestionSchema
                break
            case 'inductive-challenge':
                schema = inductiveQuestionSchema
                break
            case 'switch-challenge':
                schema = switchQuestionSchema
                break
            default:
                return { success: false, error: `Unknown game type: ${gameType}` }
        }

        const result = schema.safeParse(data)

        if (result.success) {
            return { success: true, data: result.data }
        } else {
            console.warn('Question validation failed:', result.error.format())
            return { success: false, error: result.error.message }
        }
    } catch (error) {
        return { success: false, error: error.message }
    }
}

/**
 * Validates that a grid is properly formed (all rows same length)
 */
export const validateGridDimensions = (grid) => {
    if (!Array.isArray(grid) || grid.length === 0) return false

    const rowLength = grid[0].length
    return grid.every(row => Array.isArray(row) && row.length === rowLength)
}
