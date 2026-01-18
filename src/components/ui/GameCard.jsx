import { motion } from 'framer-motion'

/**
 * GameCard - Card component for displaying game info on dashboard
 */
const GameCard = ({
    game,
    stats,
    onPlay,
    index = 0
}) => {
    const getTrendIcon = (trend) => {
        switch (trend) {
            case 'up':
                return (
                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                )
            case 'down':
                return (
                    <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                )
            default:
                return (
                    <svg className="w-4 h-4 text-dark-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
                    </svg>
                )
        }
    }

    return (
        <motion.div
            className="glass rounded-xl p-6 hover-lift cursor-pointer group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => onPlay(game)}
        >
            {/* Game icon and title */}
            <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-2xl">
                    {game.icon || '🎮'}
                </div>
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors">
                        {game.name}
                    </h3>
                    <p className="text-sm text-dark-400 line-clamp-2">
                        {game.short_description}
                    </p>
                </div>
            </div>

            {/* Stats */}
            {stats && (
                <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="bg-dark-800/50 rounded-lg p-3 text-center">
                        <p className="text-xs text-dark-400 mb-1">Best Score</p>
                        <p className="text-lg font-bold text-white">{stats.bestScore || 0}</p>
                    </div>
                    <div className="bg-dark-800/50 rounded-lg p-3 text-center">
                        <p className="text-xs text-dark-400 mb-1">Accuracy</p>
                        <p className="text-lg font-bold text-primary-400">{stats.bestAccuracy || 0}%</p>
                    </div>
                    <div className="bg-dark-800/50 rounded-lg p-3 text-center">
                        <p className="text-xs text-dark-400 mb-1">Trend</p>
                        <div className="flex items-center justify-center">
                            {getTrendIcon(stats.trend)}
                        </div>
                    </div>
                </div>
            )}

            {/* Play button */}
            <button
                className="w-full py-3 bg-primary-500 hover:bg-primary-600 
                   text-white font-medium rounded-lg transition-all
                   group-hover:shadow-glow"
                onClick={(e) => {
                    e.stopPropagation()
                    onPlay(game)
                }}
            >
                {stats?.totalAttempts > 0 ? 'Play Again' : 'Start Playing'}
            </button>
        </motion.div>
    )
}

export default GameCard
