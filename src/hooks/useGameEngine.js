import { useCallback, useEffect } from 'react'
import { useGameStore } from '../stores/gameStore'
import { useAuthStore } from '../stores/authStore'
import { supabase } from '../lib/supabase'

/**
 * useGameEngine - Core hook for game logic
 * Manages game initialization, question flow, and scoring
 */
export const useGameEngine = () => {
    const {
        currentGame,
        currentQuestion,
        currentDifficulty,
        totalQuestions,
        correctAnswers,
        wrongAnswers,
        isGameActive,
        isGameComplete,
        gameMode,
        initializeGame,
        submitAnswer,
        endGame,
        resetGame,
        hasActiveSession,
        currentAttemptId,
        resumeSession,
        checkForActiveSession
    } = useGameStore()

    const { user } = useAuthStore()

    // Calculate current stats
    const accuracy = totalQuestions > 0
        ? ((correctAnswers / totalQuestions) * 100).toFixed(1)
        : 0

    // Start a new game
    const startGame = useCallback(async (gameId, timerMinutes, mode = 'practice') => {
        return await initializeGame(gameId, timerMinutes, mode)
    }, [initializeGame])

    // Handle answer submission
    const handleAnswer = useCallback(async (answer) => {
        return await submitAnswer(answer)
    }, [submitAnswer])

    // Check for game instructions shown
    const checkInstructionsShown = useCallback(async (gameId) => {
        if (!user) return true // If not logged in, assume shown

        try {
            const { data } = await supabase
                .from('user_game_meta')
                .select('instructions_shown')
                .eq('user_id', user.id)
                .eq('game_id', gameId)
                .single()

            return data?.instructions_shown || false
        } catch {
            return false
        }
    }, [user])

    // Mark instructions as shown
    const markInstructionsShown = useCallback(async (gameId) => {
        if (!user) return

        try {
            await supabase
                .from('user_game_meta')
                .upsert({
                    user_id: user.id,
                    game_id: gameId,
                    instructions_shown: true
                }, {
                    onConflict: 'user_id,game_id'
                })
        } catch (error) {
            console.error('Error marking instructions shown:', error)
        }
    }, [user])

    // Check for active session on mount
    const checkActiveSession = useCallback(async () => {
        if (!user) return null
        return await checkForActiveSession(user.id)
    }, [user, checkForActiveSession])

    return {
        // Game state
        currentGame,
        currentQuestion,
        currentDifficulty,
        isGameActive,
        isGameComplete,
        gameMode,

        // Stats
        totalQuestions,
        correctAnswers,
        wrongAnswers,
        accuracy,

        // Actions
        startGame,
        handleAnswer,
        endGame,
        resetGame,

        // Session management
        hasActiveSession,
        currentAttemptId,
        resumeSession,
        checkActiveSession,

        // Instructions
        checkInstructionsShown,
        markInstructionsShown
    }
}
