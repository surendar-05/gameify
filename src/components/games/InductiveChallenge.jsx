import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { shuffleArray } from '../../lib/gameUtils'

/**
 * InductiveChallenge - Sequence pattern recognition game
 * Premium card-based UI with complexity scaling by difficulty
 * Easy: 4 items in sequence, 4 options
 * Medium: 6 items in sequence, 5 options
 * Hard: 8 items in sequence, 6 options
 */
const InductiveChallenge = ({ question, onAnswer, disabled }) => {
    const [selectedAnswer, setSelectedAnswer] = useState(null)

    // Parse question data
    const questionData = question?.question_data || {}
    const sequence = questionData.sequence || []
    const rawOptions = questionData.options || []
    const difficulty = question?.difficulty || 'easy'

    // Shuffle options on mount (memoized to prevent re-shuffle on re-render)
    const options = useMemo(() => {
        return shuffleArray(rawOptions)
    }, [question?.id])

    // Color mapping for shapes
    const colorMap = {
        blue: { bg: 'from-blue-400 to-blue-600', fill: '#3b82f6', light: 'bg-blue-100' },
        red: { bg: 'from-red-400 to-red-600', fill: '#ef4444', light: 'bg-red-100' },
        green: { bg: 'from-green-400 to-green-600', fill: '#22c55e', light: 'bg-green-100' },
        yellow: { bg: 'from-yellow-400 to-yellow-600', fill: '#eab308', light: 'bg-yellow-100' },
        purple: { bg: 'from-purple-400 to-purple-600', fill: '#a855f7', light: 'bg-purple-100' },
        orange: { bg: 'from-orange-400 to-orange-600', fill: '#f97316', light: 'bg-orange-100' },
        pink: { bg: 'from-pink-400 to-pink-600', fill: '#ec4899', light: 'bg-pink-100' },
        cyan: { bg: 'from-cyan-400 to-cyan-600', fill: '#06b6d4', light: 'bg-cyan-100' }
    }

    // Render shape card (premium white card style like the reference)
    const renderShapeCard = (element, size = 'md', isQuestion = false) => {
        if (isQuestion || element === '?') {
            const sizeClasses = {
                sm: 'w-12 h-12',
                md: 'w-16 h-16',
                lg: 'w-20 h-20'
            }
            return (
                <div className={`${sizeClasses[size]} rounded-xl bg-primary-500/20 border-2 
                    border-primary-500/50 border-dashed flex items-center justify-center shadow-lg`}>
                    <span className="text-primary-400 font-bold text-2xl">?</span>
                </div>
            )
        }

        // Parse shape-color format
        const parts = (element || '').toString().split('-')
        const shape = parts[0]?.toLowerCase() || element
        const color = parts[1]?.toLowerCase() || 'blue'
        const colorConfig = colorMap[color] || colorMap.blue

        const sizeClasses = {
            sm: { card: 'w-12 h-12', icon: 28 },
            md: { card: 'w-16 h-16', icon: 40 },
            lg: { card: 'w-20 h-20', icon: 52 }
        }

        const { card, icon } = sizeClasses[size]

        // Shape rendering
        const renderSVGShape = () => {
            const center = icon / 2
            const shapeSize = icon * 0.7

            switch (shape) {
                case 'circle':
                    return <circle cx={center} cy={center} r={shapeSize / 2} fill={colorConfig.fill} />
                case 'square':
                    return (
                        <rect
                            x={center - shapeSize / 2}
                            y={center - shapeSize / 2}
                            width={shapeSize}
                            height={shapeSize}
                            fill={colorConfig.fill}
                        />
                    )
                case 'triangle':
                    const h = shapeSize
                    return (
                        <polygon
                            points={`${center},${center - h / 2} ${center - h / 2},${center + h / 2} ${center + h / 2},${center + h / 2}`}
                            fill={colorConfig.fill}
                        />
                    )
                case 'star':
                    return (
                        <text
                            x={center}
                            y={center + icon / 8}
                            textAnchor="middle"
                            fontSize={shapeSize}
                            fill={colorConfig.fill}
                        >
                            ★
                        </text>
                    )
                case 'diamond':
                    return (
                        <polygon
                            points={`${center},${center - shapeSize / 2} ${center + shapeSize / 2},${center} ${center},${center + shapeSize / 2} ${center - shapeSize / 2},${center}`}
                            fill={colorConfig.fill}
                        />
                    )
                case 'heart':
                    return (
                        <text
                            x={center}
                            y={center + icon / 8}
                            textAnchor="middle"
                            fontSize={shapeSize}
                            fill={colorConfig.fill}
                        >
                            ♥
                        </text>
                    )
                case 'hexagon':
                    return (
                        <text
                            x={center}
                            y={center + icon / 8}
                            textAnchor="middle"
                            fontSize={shapeSize}
                            fill={colorConfig.fill}
                        >
                            ⬡
                        </text>
                    )
                case 'cross':
                case 'plus':
                    return (
                        <text
                            x={center}
                            y={center + icon / 8}
                            textAnchor="middle"
                            fontSize={shapeSize}
                            fill={colorConfig.fill}
                            fontWeight="bold"
                        >
                            +
                        </text>
                    )
                default:
                    // For numbers or letters
                    return (
                        <text
                            x={center}
                            y={center + icon / 6}
                            textAnchor="middle"
                            fontSize={shapeSize * 0.6}
                            fill={colorConfig.fill}
                            fontWeight="bold"
                        >
                            {element}
                        </text>
                    )
            }
        }

        return (
            <div
                className={`${card} rounded-xl bg-white shadow-lg border-2 border-gray-100 
                    flex items-center justify-center transition-transform hover:scale-105`}
            >
                <svg width={icon} height={icon}>
                    {renderSVGShape()}
                </svg>
            </div>
        )
    }

    // Render arrow connector
    const renderArrow = () => (
        <motion.div
            className="flex items-center justify-center px-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className="w-6 h-1 bg-gradient-to-r from-dark-500 to-dark-400 rounded-full relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 
                    border-l-[6px] border-l-dark-400 
                    border-t-[4px] border-t-transparent 
                    border-b-[4px] border-b-transparent">
                </div>
            </div>
        </motion.div>
    )

    // Handle answer selection
    const handleSelect = (answer) => {
        if (disabled) return
        setSelectedAnswer(answer)
        onAnswer(answer)
    }

    // Get difficulty label
    const getDifficultyConfig = () => {
        switch (difficulty) {
            case 'hard':
                return { label: 'HARD', color: 'text-red-400 bg-red-500/20', cols: 'grid-cols-3' }
            case 'medium':
                return { label: 'MEDIUM', color: 'text-yellow-400 bg-yellow-500/20', cols: 'grid-cols-3' }
            default:
                return { label: 'EASY', color: 'text-green-400 bg-green-500/20', cols: 'grid-cols-2' }
        }
    }

    const diffConfig = getDifficultyConfig()

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Header with difficulty */}
            <div className="flex items-center gap-3">
                <p className="text-dark-300 text-center">
                    Find the pattern and select what comes next
                </p>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${diffConfig.color}`}>
                    {diffConfig.label}
                </span>
            </div>

            {/* Sequence Display - Premium Card Layout */}
            <motion.div
                className="glass rounded-2xl p-6 w-full max-w-2xl"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Flow visualization */}
                <div className="flex items-center justify-center gap-1 flex-wrap">
                    {sequence.map((element, index) => (
                        <motion.div
                            key={index}
                            className="flex items-center"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            {renderShapeCard(element, 'md', element === '?')}
                            {/* Arrow between items (not after last or before ?) */}
                            {index < sequence.length - 1 && element !== '?' && sequence[index + 1] !== '?' && renderArrow()}
                        </motion.div>
                    ))}
                </div>

                {/* Pattern hint based on difficulty */}
                <motion.div
                    className="mt-4 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <p className="text-xs text-dark-500">
                        {difficulty === 'easy' && '💡 Look for simple patterns like shape or color repetition'}
                        {difficulty === 'medium' && '💡 Consider alternating patterns or color sequences'}
                        {difficulty === 'hard' && '💡 Complex patterns may involve multiple rules'}
                    </p>
                </motion.div>
            </motion.div>

            {/* Decorative connector */}
            <motion.div
                className="flex flex-col items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                <div className="w-1 h-6 bg-gradient-to-b from-dark-500 to-dark-600 rounded-full"></div>
                <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center">
                    <span className="text-white text-sm">↓</span>
                </div>
                <div className="w-1 h-6 bg-gradient-to-b from-dark-600 to-dark-500 rounded-full"></div>
            </motion.div>

            {/* Options - Card Grid */}
            <motion.div
                className="w-full max-w-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <p className="text-sm text-dark-400 text-center mb-4">Select the next element:</p>
                <div className={`grid ${diffConfig.cols} gap-4`}>
                    {options.map((option, index) => (
                        <motion.button
                            key={index}
                            className={`p-4 rounded-xl transition-all flex items-center justify-center
                                ${selectedAnswer === option
                                    ? 'ring-2 ring-primary-500 bg-primary-500/20 shadow-lg shadow-primary-500/20'
                                    : 'glass hover:bg-dark-700 hover:shadow-lg'
                                }`}
                            onClick={() => handleSelect(option)}
                            disabled={disabled}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + index * 0.1 }}
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {renderShapeCard(option, 'lg')}
                        </motion.button>
                    ))}
                </div>
            </motion.div>
        </div>
    )
}

export default InductiveChallenge
