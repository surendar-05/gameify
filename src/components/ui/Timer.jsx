import { motion } from 'framer-motion'

/**
 * Timer - Visual timer display with progress ring
 */
const Timer = ({
    formattedTime,
    progress,
    isWarning,
    isCritical,
    size = 'md'
}) => {
    const sizeConfig = {
        sm: { width: 60, stroke: 4, fontSize: 'text-lg' },
        md: { width: 80, stroke: 5, fontSize: 'text-2xl' },
        lg: { width: 120, stroke: 6, fontSize: 'text-4xl' }
    }

    const config = sizeConfig[size]
    const radius = (config.width - config.stroke) / 2
    const circumference = radius * 2 * Math.PI
    const offset = circumference - (progress / 100) * circumference

    // Determine color based on state
    const getColor = () => {
        if (isCritical) return '#ef4444' // Red
        if (isWarning) return '#f59e0b' // Amber
        return '#3b82f6' // Blue
    }

    return (
        <div className="relative inline-flex items-center justify-center">
            {/* Background circle */}
            <svg width={config.width} height={config.width} className="transform -rotate-90">
                <circle
                    cx={config.width / 2}
                    cy={config.width / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth={config.stroke}
                />
                {/* Progress circle */}
                <motion.circle
                    cx={config.width / 2}
                    cy={config.width / 2}
                    r={radius}
                    fill="none"
                    stroke={getColor()}
                    strokeWidth={config.stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.5 }}
                />
            </svg>

            {/* Time display */}
            <motion.span
                className={`absolute ${config.fontSize} font-bold ${isCritical ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-white'
                    }`}
                animate={isCritical ? { scale: [1, 1.1, 1] } : {}}
                transition={{ repeat: Infinity, duration: 0.5 }}
            >
                {formattedTime}
            </motion.span>
        </div>
    )
}

export default Timer
