import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'

/**
 * Game Store - Manages game state, questions, scoring, and session persistence
 * This is the core engine that drives all game functionality
 */
export const useGameStore = create(
    persist(
        (set, get) => ({
            // Current game info
            currentGame: null,
            gameMode: 'practice', // 'practice' or 'exam'

            // Timer state
            timerDuration: 0, // in seconds
            timeRemaining: 0,
            isTimerRunning: false,

            // Question state
            questions: [],
            currentQuestion: null,
            currentQuestionIndex: 0,

            // Scoring state
            totalQuestions: 0,
            correctAnswers: 0,
            wrongAnswers: 0,
            questionHistory: [], // Array of { questionId, answer, isCorrect, responseTime }

            // Difficulty state
            currentDifficulty: 'easy',
            consecutiveCorrect: 0,

            // Timing for response
            questionStartTime: null,
            responseTimes: [],

            // Attempt tracking
            currentAttemptId: null,
            isGameActive: false,
            isGameComplete: false,

            // Session persistence
            hasActiveSession: false,

            // ==========================================
            // Game Initialization
            // ==========================================

            initializeGame: async (gameId, timerMinutes, mode = 'practice') => {
                try {
                    // Fetch game details
                    const { data: game, error: gameError } = await supabase
                        .from('games')
                        .select('*')
                        .eq('id', gameId)
                        .single()

                    if (gameError) throw gameError

                    const timerSeconds = timerMinutes * 60

                    // Create attempt record
                    const { data: attempt, error: attemptError } = await supabase
                        .from('attempts')
                        .insert({
                            user_id: (await supabase.auth.getUser()).data.user.id,
                            game_id: gameId,
                            mode,
                            timer_duration: timerSeconds
                        })
                        .select()
                        .single()

                    if (attemptError) throw attemptError

                    set({
                        currentGame: game,
                        gameMode: mode,
                        timerDuration: timerSeconds,
                        timeRemaining: timerSeconds,
                        isTimerRunning: false,
                        questions: [],
                        currentQuestion: null,
                        currentQuestionIndex: 0,
                        totalQuestions: 0,
                        correctAnswers: 0,
                        wrongAnswers: 0,
                        questionHistory: [],
                        currentDifficulty: 'easy',
                        consecutiveCorrect: 0,
                        questionStartTime: null,
                        responseTimes: [],
                        currentAttemptId: attempt.id,
                        isGameActive: true,
                        isGameComplete: false,
                        hasActiveSession: true
                    })

                    // Load first question
                    await get().loadNextQuestion()

                    return { success: true }
                } catch (error) {
                    console.error('Game initialization error:', error)
                    return { success: false, error: error.message }
                }
            },

            // ==========================================
            // Question Management
            // ==========================================

            loadNextQuestion: async () => {
                try {
                    const { currentGame, currentDifficulty, questionHistory } = get()

                    if (!currentGame) return

                    // Get IDs of already answered questions
                    const answeredIds = questionHistory.map(q => q.questionId)

                    // Fetch a random question of current difficulty
                    let query = supabase
                        .from('questions')
                        .select('*')
                        .eq('game_id', currentGame.id)
                        .eq('difficulty', currentDifficulty)

                    if (answeredIds.length > 0) {
                        query = query.not('id', 'in', `(${answeredIds.join(',')})`)
                    }

                    const { data: questions, error } = await query

                    if (error) throw error

                    if (questions && questions.length > 0) {
                        // Pick a random question
                        const randomIndex = Math.floor(Math.random() * questions.length)
                        const nextQuestion = questions[randomIndex]

                        set({
                            currentQuestion: nextQuestion,
                            questionStartTime: Date.now()
                        })
                    } else {
                        // No more questions at this difficulty, try other difficulties
                        const difficulties = ['easy', 'medium', 'hard']
                        for (const diff of difficulties) {
                            if (diff === currentDifficulty) continue

                            let fallbackQuery = supabase
                                .from('questions')
                                .select('*')
                                .eq('game_id', currentGame.id)
                                .eq('difficulty', diff)

                            if (answeredIds.length > 0) {
                                fallbackQuery = fallbackQuery.not('id', 'in', `(${answeredIds.join(',')})`)
                            }

                            const { data: fallbackQuestions } = await fallbackQuery

                            if (fallbackQuestions && fallbackQuestions.length > 0) {
                                const randomIndex = Math.floor(Math.random() * fallbackQuestions.length)
                                set({
                                    currentQuestion: fallbackQuestions[randomIndex],
                                    currentDifficulty: diff,
                                    questionStartTime: Date.now()
                                })
                                return
                            }
                        }

                        // If truly no questions left, recycle questions
                        set({ questionHistory: [] })
                        await get().loadNextQuestion()
                    }
                } catch (error) {
                    console.error('Load question error:', error)
                }
            },

            // ==========================================
            // Answer Handling
            // ==========================================

            submitAnswer: async (answer) => {
                const {
                    currentQuestion,
                    questionHistory,
                    questionStartTime,
                    correctAnswers,
                    wrongAnswers,
                    totalQuestions,
                    consecutiveCorrect,
                    currentDifficulty
                } = get()

                if (!currentQuestion) return { isCorrect: false }

                const responseTime = Date.now() - questionStartTime
                const isCorrect = answer === currentQuestion.correct_answer

                // Update history
                const newHistoryItem = {
                    questionId: currentQuestion.id,
                    answer,
                    correctAnswer: currentQuestion.correct_answer,
                    isCorrect,
                    responseTime,
                    difficulty: currentDifficulty
                }

                // Calculate new stats
                const newCorrect = isCorrect ? correctAnswers + 1 : correctAnswers
                const newWrong = isCorrect ? wrongAnswers : wrongAnswers + 1
                const newTotal = totalQuestions + 1
                const newConsecutive = isCorrect ? consecutiveCorrect + 1 : 0

                // Calculate accuracy
                const accuracy = newTotal > 0 ? (newCorrect / newTotal) * 100 : 0

                // Determine if difficulty should increase
                let newDifficulty = currentDifficulty
                if (newConsecutive >= 3) {
                    // Check if accuracy is good enough
                    if (accuracy >= 40) {
                        if (currentDifficulty === 'easy') {
                            newDifficulty = 'medium'
                        } else if (currentDifficulty === 'medium') {
                            newDifficulty = 'hard'
                        }
                    }
                }

                set({
                    questionHistory: [...questionHistory, newHistoryItem],
                    correctAnswers: newCorrect,
                    wrongAnswers: newWrong,
                    totalQuestions: newTotal,
                    consecutiveCorrect: newConsecutive,
                    currentDifficulty: newDifficulty,
                    responseTimes: [...get().responseTimes, responseTime]
                })

                // Persist session data
                await get().saveSession()

                // Load next question
                await get().loadNextQuestion()

                return {
                    isCorrect,
                    correctAnswer: currentQuestion.correct_answer,
                    explanation: currentQuestion.explanation
                }
            },

            // ==========================================
            // Timer Management
            // ==========================================

            startTimer: () => {
                set({ isTimerRunning: true })
            },

            pauseTimer: () => {
                set({ isTimerRunning: false })
            },

            tick: () => {
                const { timeRemaining, isTimerRunning } = get()

                if (isTimerRunning && timeRemaining > 0) {
                    set({ timeRemaining: timeRemaining - 1 })
                }

                if (timeRemaining <= 1) {
                    get().endGame()
                }
            },

            // ==========================================
            // Game Completion
            // ==========================================

            endGame: async () => {
                const {
                    currentAttemptId,
                    totalQuestions,
                    correctAnswers,
                    wrongAnswers,
                    responseTimes,
                    timerDuration,
                    currentDifficulty,
                    questionHistory
                } = get()

                if (!currentAttemptId) return

                // Calculate final stats
                const accuracy = totalQuestions > 0
                    ? parseFloat(((correctAnswers / totalQuestions) * 100).toFixed(2))
                    : 0

                const avgResponseTime = responseTimes.length > 0
                    ? parseFloat((responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(2))
                    : 0

                // Calculate score (correct answers * difficulty multiplier)
                const difficultyMultiplier = { easy: 1, medium: 2, hard: 3 }
                let score = 0
                questionHistory.forEach(q => {
                    if (q.isCorrect) {
                        score += difficultyMultiplier[q.difficulty] || 1
                    }
                })

                // Update attempt in database
                await supabase
                    .from('attempts')
                    .update({
                        total_questions: totalQuestions,
                        correct_answers: correctAnswers,
                        wrong_answers: wrongAnswers,
                        accuracy,
                        avg_response_time: avgResponseTime,
                        score,
                        difficulty_reached: currentDifficulty,
                        question_history: questionHistory,
                        completed_at: new Date().toISOString(),
                        is_completed: true
                    })
                    .eq('id', currentAttemptId)

                set({
                    isTimerRunning: false,
                    isGameActive: false,
                    isGameComplete: true,
                    hasActiveSession: false
                })

                return currentAttemptId
            },

            // ==========================================
            // Session Persistence (Resume functionality)
            // ==========================================

            saveSession: async () => {
                const { currentAttemptId, timeRemaining, questionHistory, currentDifficulty, consecutiveCorrect } = get()

                if (!currentAttemptId) return

                await supabase
                    .from('attempts')
                    .update({
                        session_data: {
                            timeRemaining,
                            currentDifficulty,
                            consecutiveCorrect,
                            savedAt: Date.now()
                        },
                        total_questions: get().totalQuestions,
                        correct_answers: get().correctAnswers,
                        wrong_answers: get().wrongAnswers,
                        question_history: questionHistory
                    })
                    .eq('id', currentAttemptId)
            },

            resumeSession: async (attemptId) => {
                try {
                    const { data: attempt, error } = await supabase
                        .from('attempts')
                        .select('*, games(*)')
                        .eq('id', attemptId)
                        .single()

                    if (error) throw error

                    if (!attempt || attempt.is_completed) {
                        return { success: false, error: 'Session not found or already completed' }
                    }

                    const sessionData = attempt.session_data || {}

                    set({
                        currentGame: attempt.games,
                        gameMode: attempt.mode,
                        timerDuration: attempt.timer_duration,
                        timeRemaining: sessionData.timeRemaining || attempt.timer_duration,
                        isTimerRunning: false,
                        questionHistory: attempt.question_history || [],
                        totalQuestions: attempt.total_questions,
                        correctAnswers: attempt.correct_answers,
                        wrongAnswers: attempt.wrong_answers,
                        currentDifficulty: sessionData.currentDifficulty || 'easy',
                        consecutiveCorrect: sessionData.consecutiveCorrect || 0,
                        currentAttemptId: attempt.id,
                        isGameActive: true,
                        isGameComplete: false,
                        hasActiveSession: true
                    })

                    await get().loadNextQuestion()

                    return { success: true }
                } catch (error) {
                    return { success: false, error: error.message }
                }
            },

            checkForActiveSession: async (userId) => {
                try {
                    const { data: attempt } = await supabase
                        .from('attempts')
                        .select('*')
                        .eq('user_id', userId)
                        .eq('is_completed', false)
                        .order('started_at', { ascending: false })
                        .limit(1)
                        .single()

                    return attempt || null
                } catch {
                    return null
                }
            },

            // ==========================================
            // Reset
            // ==========================================

            resetGame: () => {
                set({
                    currentGame: null,
                    gameMode: 'practice',
                    timerDuration: 0,
                    timeRemaining: 0,
                    isTimerRunning: false,
                    questions: [],
                    currentQuestion: null,
                    currentQuestionIndex: 0,
                    totalQuestions: 0,
                    correctAnswers: 0,
                    wrongAnswers: 0,
                    questionHistory: [],
                    currentDifficulty: 'easy',
                    consecutiveCorrect: 0,
                    questionStartTime: null,
                    responseTimes: [],
                    currentAttemptId: null,
                    isGameActive: false,
                    isGameComplete: false,
                    hasActiveSession: false
                })
            }
        }),
        {
            name: 'game-storage',
            partialize: (state) => ({
                currentAttemptId: state.currentAttemptId,
                hasActiveSession: state.hasActiveSession
            })
        }
    )
)
