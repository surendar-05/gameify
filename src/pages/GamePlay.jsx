import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../stores/gameStore'
import { useTimer } from '../hooks/useTimer'
import Timer from '../components/ui/Timer'
import DeductiveChallenge from '../components/games/DeductiveChallenge'
import InductiveChallenge from '../components/games/InductiveChallenge'
import SwitchChallenge from '../components/games/SwitchChallenge'

/**
 * GamePlay - Main game container that renders the appropriate game component
 */
const GamePlay = () => {
    const { gameId } = useParams()
    const navigate = useNavigate()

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
        submitAnswer,
        endGame,
        startTimer
    } = useGameStore()

    const [showFeedback, setShowFeedback] = useState(false)
    const [lastAnswer, setLastAnswer] = useState(null)

    // Timer hook
    const timer = useTimer(async () => {
        // Timer completed - end game
        const attemptId = await endGame()
        if (attemptId) {
            navigate(`/results/${attemptId}`)
        }
    })

    // Start timer on mount
    useEffect(() => {
        if (isGameActive && !timer.isRunning) {
            startTimer()
        }
    }, [isGameActive, timer.isRunning, startTimer])

    // Handle game completion
    useEffect(() => {
        if (isGameComplete) {
            const attemptId = useGameStore.getState().currentAttemptId
            navigate(`/results/${attemptId}`)
        }
    }, [isGameComplete, navigate])

    // Handle answer selection
    const handleAnswer = async (answer) => {
        const result = await submitAnswer(answer)

        // Show feedback briefly in practice mode
        if (gameMode === 'practice') {
            setLastAnswer(result)
            setShowFeedback(true)

            setTimeout(() => {
                setShowFeedback(false)
                setLastAnswer(null)
            }, 1000)
        }
    }

    // Handle early exit
    const handleExit = async () => {
        if (confirm('Are you sure you want to end the game? Your progress will be saved.')) {
            const attemptId = await endGame()
            if (attemptId) {
                navigate(`/results/${attemptId}`)
            } else {
                navigate('/dashboard')
            }
        }
    }

    // Calculate accuracy
    const accuracy = totalQuestions > 0
        ? ((correctAnswers / totalQuestions) * 100).toFixed(0)
        : 0

    // Render game component based on game slug
    const renderGameComponent = () => {
        if (!currentQuestion) {
            return (
                <div className="flex items-center justify-center h-64">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-dark-300">Loading question...</p>
                    </div>
                </div>
            )
        }

        const gameProps = {
            question: currentQuestion,
            onAnswer: handleAnswer,
            disabled: showFeedback
        }

        switch (currentGame?.slug) {
            case 'deductive-challenge':
                return <DeductiveChallenge {...gameProps} />
            case 'inductive-challenge':
                return <InductiveChallenge {...gameProps} />
            case 'switch-challenge':
                return <SwitchChallenge {...gameProps} />
            default:
                return <div className="text-center text-dark-400">Game not found</div>
        }
    }

    if (!isGameActive && !isGameComplete) {
        return (
            <div className="min-h-screen pt-20 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-dark-300 mb-4">No active game session</p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-6 py-3 gradient-primary text-white font-medium rounded-xl"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen pt-20 pb-8">
            <div className="max-w-4xl mx-auto px-4">
                {/* Game Header */}
                <div className="flex items-center justify-between mb-6">
                    {/* Game Info */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-xl">
                            {currentGame?.icon || '🎮'}
                        </div>
                        <div>
                            <h1 className="text-xl font-semibold text-white">{currentGame?.name}</h1>
                            <div className="flex items-center gap-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${currentDifficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                                    currentDifficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                    {currentDifficulty.toUpperCase()}
                                </span>
                                <span className="text-dark-400">•</span>
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${gameMode === 'practice' ? 'bg-primary-500/20 text-primary-400' :
                                    'bg-accent-500/20 text-accent-400'
                                    }`}>
                                    {gameMode.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Timer */}
                    <Timer
                        formattedTime={timer.formattedTime}
                        progress={timer.progress}
                        isWarning={timer.isWarning}
                        isCritical={timer.isCritical}
                        size="md"
                    />
                </div>

                {/* Stats Bar */}
                <div className="glass rounded-xl p-4 mb-6">
                    <div className="grid grid-cols-4 gap-4 text-center">
                        <div>
                            <p className="text-dark-400 text-xs mb-1">Questions</p>
                            <p className="text-xl font-bold text-white">{totalQuestions}</p>
                        </div>
                        <div>
                            <p className="text-dark-400 text-xs mb-1">Correct</p>
                            <p className="text-xl font-bold text-green-400">{correctAnswers}</p>
                        </div>
                        <div>
                            <p className="text-dark-400 text-xs mb-1">Wrong</p>
                            <p className="text-xl font-bold text-red-400">{wrongAnswers}</p>
                        </div>
                        <div>
                            <p className="text-dark-400 text-xs mb-1">Accuracy</p>
                            <p className="text-xl font-bold text-primary-400">{accuracy}%</p>
                        </div>
                    </div>
                </div>

                {/* Game Area */}
                <motion.div
                    className="glass rounded-2xl p-6 min-h-[400px] relative"
                    layout
                >
                    {/* Feedback Overlay */}
                    <AnimatePresence>
                        {showFeedback && lastAnswer && (
                            <motion.div
                                className={`absolute inset-0 rounded-2xl flex items-center justify-center z-10 ${lastAnswer.isCorrect
                                    ? 'bg-green-500/20 backdrop-blur-sm'
                                    : 'bg-red-500/20 backdrop-blur-sm'
                                    }`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <div className="text-center">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="text-6xl mb-4"
                                    >
                                        {lastAnswer.isCorrect ? '✓' : '✗'}
                                    </motion.div>
                                    <p className={`text-xl font-bold ${lastAnswer.isCorrect ? 'text-green-400' : 'text-red-400'
                                        }`}>
                                        {lastAnswer.isCorrect ? 'Correct!' : 'Incorrect'}
                                    </p>
                                    {!lastAnswer.isCorrect && lastAnswer.explanation && gameMode === 'practice' && (
                                        <p className="text-dark-300 mt-2 max-w-sm mx-auto text-sm">
                                            {lastAnswer.explanation}
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Game Component */}
                    {renderGameComponent()}
                </motion.div>

                {/* Exit Button */}
                <div className="mt-6 text-center">
                    <button
                        onClick={handleExit}
                        className="text-dark-400 hover:text-white text-sm transition-colors"
                    >
                        End Game Early
                    </button>
                </div>
            </div>
        </div>
    )
}

export default GamePlay
