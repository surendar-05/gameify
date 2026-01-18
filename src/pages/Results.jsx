import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useGameStore } from '../stores/gameStore'

/**
 * Results - Post-game results screen with detailed stats
 */
const Results = () => {
    const { attemptId } = useParams()
    const navigate = useNavigate()
    const { resetGame } = useGameStore()

    const [attempt, setAttempt] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    // Fetch attempt data
    useEffect(() => {
        const fetchAttempt = async () => {
            try {
                const { data, error } = await supabase
                    .from('attempts')
                    .select('*, games(*)')
                    .eq('id', attemptId)
                    .single()

                if (error) throw error
                setAttempt(data)
            } catch (error) {
                console.error('Error fetching attempt:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchAttempt()

        // Reset game state
        resetGame()
    }, [attemptId, resetGame])

    // Format time from seconds
    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}m ${secs}s`
    }

    // Get grade based on accuracy
    const getGrade = (accuracy) => {
        if (accuracy >= 90) return { grade: 'A+', color: 'text-green-400', message: 'Outstanding!' }
        if (accuracy >= 80) return { grade: 'A', color: 'text-green-400', message: 'Excellent!' }
        if (accuracy >= 70) return { grade: 'B', color: 'text-blue-400', message: 'Good job!' }
        if (accuracy >= 60) return { grade: 'C', color: 'text-yellow-400', message: 'Keep practicing!' }
        if (accuracy >= 50) return { grade: 'D', color: 'text-orange-400', message: 'Room for improvement' }
        return { grade: 'F', color: 'text-red-400', message: 'Don\'t give up!' }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen pt-20 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-dark-300">Loading results...</p>
                </div>
            </div>
        )
    }

    if (!attempt) {
        return (
            <div className="min-h-screen pt-20 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-dark-300 mb-4">Results not found</p>
                    <Link
                        to="/dashboard"
                        className="px-6 py-3 gradient-primary text-white font-medium rounded-xl"
                    >
                        Return to Dashboard
                    </Link>
                </div>
            </div>
        )
    }

    const gradeInfo = getGrade(attempt.accuracy || 0)

    return (
        <div className="min-h-screen pt-20 pb-12">
            <div className="max-w-2xl mx-auto px-4">
                {/* Header */}
                <motion.div
                    className="text-center mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center text-4xl mx-auto mb-4">
                        {attempt.games?.icon || '🎮'}
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">{attempt.games?.name}</h1>
                    <p className="text-dark-400">Game Complete!</p>
                </motion.div>

                {/* Grade Card */}
                <motion.div
                    className="glass rounded-2xl p-8 text-center mb-6"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    <motion.div
                        className={`text-7xl font-bold ${gradeInfo.color} mb-2`}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: 'spring' }}
                    >
                        {gradeInfo.grade}
                    </motion.div>
                    <p className="text-xl text-white">{gradeInfo.message}</p>
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                    className="glass rounded-2xl p-6 mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <h2 className="text-lg font-semibold text-white mb-4">Your Performance</h2>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Total Questions */}
                        <div className="bg-dark-800/50 rounded-xl p-4">
                            <p className="text-dark-400 text-sm mb-1">Total Questions</p>
                            <p className="text-2xl font-bold text-white">{attempt.total_questions}</p>
                        </div>

                        {/* Correct Answers */}
                        <div className="bg-dark-800/50 rounded-xl p-4">
                            <p className="text-dark-400 text-sm mb-1">Correct</p>
                            <p className="text-2xl font-bold text-green-400">{attempt.correct_answers}</p>
                        </div>

                        {/* Wrong Answers */}
                        <div className="bg-dark-800/50 rounded-xl p-4">
                            <p className="text-dark-400 text-sm mb-1">Wrong</p>
                            <p className="text-2xl font-bold text-red-400">{attempt.wrong_answers}</p>
                        </div>

                        {/* Accuracy */}
                        <div className="bg-dark-800/50 rounded-xl p-4">
                            <p className="text-dark-400 text-sm mb-1">Accuracy</p>
                            <p className="text-2xl font-bold text-primary-400">{attempt.accuracy?.toFixed(1)}%</p>
                        </div>

                        {/* Average Response Time */}
                        <div className="bg-dark-800/50 rounded-xl p-4">
                            <p className="text-dark-400 text-sm mb-1">Avg Response</p>
                            <p className="text-2xl font-bold text-white">
                                {(attempt.avg_response_time / 1000).toFixed(1)}s
                            </p>
                        </div>

                        {/* Final Score */}
                        <div className="bg-dark-800/50 rounded-xl p-4">
                            <p className="text-dark-400 text-sm mb-1">Score</p>
                            <p className="text-2xl font-bold text-accent-400">{attempt.score}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Details */}
                <motion.div
                    className="glass rounded-2xl p-6 mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <h2 className="text-lg font-semibold text-white mb-4">Session Details</h2>

                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                            <span className="text-dark-400">Mode</span>
                            <span className={`font-medium ${attempt.mode === 'practice' ? 'text-primary-400' : 'text-accent-400'
                                }`}>
                                {attempt.mode === 'practice' ? 'Practice' : 'Exam'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-dark-400">Duration</span>
                            <span className="text-white font-medium">{formatDuration(attempt.timer_duration)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-dark-400">Highest Difficulty</span>
                            <span className={`font-medium ${attempt.difficulty_reached === 'hard' ? 'text-red-400' :
                                    attempt.difficulty_reached === 'medium' ? 'text-yellow-400' :
                                        'text-green-400'
                                }`}>
                                {attempt.difficulty_reached?.charAt(0).toUpperCase() + attempt.difficulty_reached?.slice(1)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-dark-400">Completed At</span>
                            <span className="text-white font-medium">
                                {new Date(attempt.completed_at).toLocaleString()}
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    className="flex flex-col sm:flex-row gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex-1 py-4 glass text-white font-semibold rounded-xl
                     hover:bg-dark-700 transition-colors"
                    >
                        Back to Dashboard
                    </button>
                    <button
                        onClick={() => navigate(`/game/${attempt.game_id}`)}
                        className="flex-1 py-4 gradient-primary text-white font-semibold rounded-xl
                     hover:shadow-glow transition-all"
                    >
                        Play Again
                    </button>
                </motion.div>
            </div>
        </div>
    )
}

export default Results
