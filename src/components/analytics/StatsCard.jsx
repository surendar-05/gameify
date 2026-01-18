import { motion } from 'framer-motion'

/**
 * StatsCard - Display a single statistic with icon and trend
 */
const StatsCard = ({
    icon,
    label,
    value,
    subValue,
    trend,
    color = 'primary',
    index = 0
}) => {
    const colorClasses = {
        primary: 'from-primary-500 to-primary-600',
        accent: 'from-accent-500 to-accent-600',
        green: 'from-green-500 to-green-600',
        purple: 'from-purple-500 to-purple-600'
    }

    return (
        <motion.div
            className="glass rounded-xl p-5 relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
        >
            {/* Background decoration */}
            <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full 
                      bg-gradient-to-br ${colorClasses[color]} opacity-10 blur-xl`} />

            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-dark-400 mb-1">{label}</p>
                    <p className="text-3xl font-bold text-white">{value}</p>
                    {subValue && (
                        <p className="text-sm text-dark-400 mt-1">{subValue}</p>
                    )}
                </div>

                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClasses[color]}
                        flex items-center justify-center text-white text-xl`}>
                    {icon}
                </div>
            </div>

            {/* Trend indicator */}
            {trend !== undefined && (
                <div className="mt-3 flex items-center gap-1">
                    {trend > 0 ? (
                        <>
                            <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                            <span className="text-sm text-green-500">+{trend}%</span>
                        </>
                    ) : trend < 0 ? (
                        <>
                            <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                            </svg>
                            <span className="text-sm text-red-500">{trend}%</span>
                        </>
                    ) : (
                        <span className="text-sm text-dark-400">No change</span>
                    )}
                </div>
            )}
        </motion.div>
    )
}

export default StatsCard
