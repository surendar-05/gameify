import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../stores/authStore'
import { useUIStore } from '../stores/uiStore'
import { useAnalytics } from '../hooks/useAnalytics'
import { useGameEngine } from '../hooks/useGameEngine'
import GameCard from '../components/ui/GameCard'
import StatsCard from '../components/analytics/StatsCard'
import AccuracyChart from '../components/analytics/AccuracyChart'
import TimerSelectionModal from '../components/modals/TimerSelectionModal'
import InstructionModal from '../components/modals/InstructionModal'

/**
 * Dashboard - Main authenticated view with games and analytics
 */
const Dashboard = () => {
    const { profile } = useAuthStore()
    const {
        games,
        totalGamesPlayed,
        overallAccuracy,
        dailyStreak,
        accuracyTrend,
        isLoading,
        getGameStats
    } = useAnalytics()
    const { checkInstructionsShown, markInstructionsShown, startGame, checkActiveSession, resumeSession } = useGameEngine()
    const {
        isTimerModalOpen,
        isInstructionModalOpen,
        selectedGame,
        openTimerModal,
        closeTimerModal,
        openInstructionModal,
        closeInstructionModal
    } = useUIStore()

    const navigate = useNavigate()
    const [pendingGameConfig, setPendingGameConfig] = useState(null)
    const [activeSession, setActiveSession] = useState(null)

    // Check for active session on mount
    useEffect(() => {
        const checkSession = async () => {
            const session = await checkActiveSession()
            if (session) {
                setActiveSession(session)
            }
        }
        checkSession()
    }, [checkActiveSession])

    // Handle game card click
    const handlePlayGame = (game) => {
        openTimerModal(game)
    }

    // Handle timer selection
    const handleTimerSelect = async (duration, mode) => {
        closeTimerModal()

        // Check if instructions need to be shown
        const instructionsShown = await checkInstructionsShown(selectedGame.id)

        if (!instructionsShown) {
            // Store pending config and show instructions
            setPendingGameConfig({ duration, mode })
            openInstructionModal(selectedGame)
        } else {
            // Start game directly
            await startGameWithConfig(selectedGame.id, duration, mode)
        }
    }

    // Handle instruction modal close (start game)
    const handleInstructionStart = async () => {
        closeInstructionModal()

        // Mark instructions as shown
        await markInstructionsShown(selectedGame.id)

        // Start game with pending config
        if (pendingGameConfig) {
            await startGameWithConfig(selectedGame.id, pendingGameConfig.duration, pendingGameConfig.mode)
            setPendingGameConfig(null)
        }
    }

    // Start game helper
    const startGameWithConfig = async (gameId, duration, mode) => {
        const result = await startGame(gameId, duration, mode)
        if (result.success) {
            navigate(`/game/${gameId}`)
        }
    }

    // Handle resume session
    const handleResumeSession = async () => {
        if (activeSession) {
            const result = await resumeSession(activeSession.id)
            if (result.success) {
                navigate(`/game/${activeSession.game_id}`)
            }
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen pt-20 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-dark-300">Loading dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen pt-20 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Welcome Header */}
                <motion.div
                    className="mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Welcome back{profile?.full_name ? `, ${profile.full_name}` : ''}! 👋
                    </h1>
                    <p className="text-dark-400">
                        Continue your cognitive training journey
                    </p>
                </motion.div>

                {/* Active Session Banner */}
                {activeSession && (
                    <motion.div
                        className="mb-8 p-4 bg-accent-500/10 border border-accent-500/20 rounded-xl"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">⏸️</span>
                                <div>
                                    <p className="text-white font-medium">You have an unfinished game session</p>
                                    <p className="text-dark-400 text-sm">Pick up where you left off</p>
                                </div>
                            </div>
                            <button
                                onClick={handleResumeSession}
                                className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white 
                         font-medium rounded-lg transition-colors"
                            >
                                Resume
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Stats Row */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatsCard
                        icon="🎮"
                        label="Games Played"
                        value={totalGamesPlayed}
                        color="primary"
                        index={0}
                    />
                    <StatsCard
                        icon="🎯"
                        label="Overall Accuracy"
                        value={`${overallAccuracy}%`}
                        color="accent"
                        index={1}
                    />
                    <StatsCard
                        icon="🔥"
                        label="Daily Streak"
                        value={dailyStreak}
                        subValue="days"
                        color="green"
                        index={2}
                    />
                    <StatsCard
                        icon="📈"
                        label="This Week"
                        value={games.reduce((sum, g) => sum + (getGameStats(g.id)?.totalAttempts || 0), 0)}
                        subValue="sessions"
                        color="purple"
                        index={3}
                    />
                </div>

                {/* Main Content Grid */}
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Games Section */}
                    <div className="lg:col-span-2">
                        <h2 className="text-xl font-semibold text-white mb-4">Choose a Game</h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            {games.map((game, index) => (
                                <GameCard
                                    key={game.id}
                                    game={game}
                                    stats={getGameStats(game.id)}
                                    onPlay={handlePlayGame}
                                    index={index}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Analytics Sidebar */}
                    <div className="space-y-6">
                        <AccuracyChart
                            data={accuracyTrend}
                            title="Your Progress"
                        />

                        {/* Quick Tips */}
                        <motion.div
                            className="glass rounded-xl p-5"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <h3 className="text-lg font-semibold text-white mb-3">💡 Quick Tips</h3>
                            <ul className="space-y-2 text-sm text-dark-300">
                                <li>• Practice daily to maintain your streak</li>
                                <li>• Start with Practice mode before Exam mode</li>
                                <li>• Take your time to understand patterns</li>
                                <li>• Review explanations to learn faster</li>
                            </ul>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <TimerSelectionModal
                isOpen={isTimerModalOpen}
                onClose={closeTimerModal}
                game={selectedGame}
                onSelect={handleTimerSelect}
            />

            <InstructionModal
                isOpen={isInstructionModalOpen}
                onClose={closeInstructionModal}
                game={selectedGame}
                onStart={handleInstructionStart}
            />
        </div>
    )
}

export default Dashboard
