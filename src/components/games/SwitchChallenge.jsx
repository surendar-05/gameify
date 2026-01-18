import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { shuffleArray, applySwitchPath } from '../../lib/gameUtils'

/**
 * SwitchChallenge - Position-swapping logic puzzle game
 * Players must determine which path of switches transforms the start sequence into the target
 */
const SwitchChallenge = ({ question, onAnswer, disabled }) => {
    const [selectedPath, setSelectedPath] = useState(null)
    const [hoveredPath, setHoveredPath] = useState(null)

    // Parse question data
    const questionData = question?.question_data || {}
    const startSequence = questionData.startSequence || []
    const switches = questionData.switches || []
    const targetSequence = questionData.targetSequence || []
    const rawOptions = questionData.options || []

    // Shuffle options on mount (memoized to prevent re-shuffle on re-render)
    const shuffledOptions = useMemo(() => {
        return shuffleArray(rawOptions)
    }, [question?.id])

    // Shape rendering helper
    const renderShape = (shapeCode, size = 'md') => {
        if (!shapeCode) return null

        // Parse shape code (format: shape-color)
        const parts = shapeCode.split('-')
        const shape = parts[0]
        const color = parts.length >= 2 ? parts[1] : 'blue'

        // Color mapping
        const colorMap = {
            blue: { bg: 'from-blue-400 to-blue-600', text: '#3b82f6' },
            red: { bg: 'from-red-400 to-red-600', text: '#ef4444' },
            green: { bg: 'from-green-400 to-green-600', text: '#22c55e' },
            yellow: { bg: 'from-yellow-400 to-yellow-600', text: '#eab308' },
            purple: { bg: 'from-purple-400 to-purple-600', text: '#a855f7' },
            orange: { bg: 'from-orange-400 to-orange-600', text: '#f97316' },
            pink: { bg: 'from-pink-400 to-pink-600', text: '#ec4899' }
        }

        const colors = colorMap[color] || colorMap.blue

        const sizeClasses = {
            sm: 'w-10 h-10',
            md: 'w-14 h-14',
            lg: 'w-16 h-16'
        }

        const iconSize = size === 'sm' ? 24 : size === 'lg' ? 40 : 32

        // Shape icons
        const shapeIcons = {
            circle: (
                <circle cx={iconSize / 2} cy={iconSize / 2} r={iconSize / 2.5} fill={colors.text} />
            ),
            square: (
                <rect
                    x={iconSize / 6}
                    y={iconSize / 6}
                    width={iconSize / 1.5}
                    height={iconSize / 1.5}
                    fill={colors.text}
                />
            ),
            triangle: (
                <polygon
                    points={`${iconSize / 2},${iconSize / 6} ${iconSize / 6},${iconSize - iconSize / 6} ${iconSize - iconSize / 6},${iconSize - iconSize / 6}`}
                    fill={colors.text}
                />
            ),
            star: (
                <text
                    x={iconSize / 2}
                    y={iconSize / 2 + iconSize / 6}
                    textAnchor="middle"
                    fontSize={iconSize / 1.3}
                    fill={colors.text}
                >
                    ★
                </text>
            ),
            diamond: (
                <polygon
                    points={`${iconSize / 2},${iconSize / 8} ${iconSize - iconSize / 8},${iconSize / 2} ${iconSize / 2},${iconSize - iconSize / 8} ${iconSize / 8},${iconSize / 2}`}
                    fill={colors.text}
                />
            ),
            heart: (
                <text
                    x={iconSize / 2}
                    y={iconSize / 2 + iconSize / 6}
                    textAnchor="middle"
                    fontSize={iconSize / 1.3}
                    fill={colors.text}
                >
                    ♥
                </text>
            ),
            hexagon: (
                <text
                    x={iconSize / 2}
                    y={iconSize / 2 + iconSize / 6}
                    textAnchor="middle"
                    fontSize={iconSize / 1.3}
                    fill={colors.text}
                >
                    ⬡
                </text>
            )
        }

        return (
            <div
                className={`${sizeClasses[size]} rounded-xl bg-white shadow-lg 
                    flex items-center justify-center border-2 border-gray-100`}
            >
                <svg width={iconSize} height={iconSize}>
                    {shapeIcons[shape] || (
                        <text
                            x={iconSize / 2}
                            y={iconSize / 2 + 6}
                            textAnchor="middle"
                            fontSize={iconSize / 2}
                            fill={colors.text}
                            fontWeight="bold"
                        >
                            {shape}
                        </text>
                    )}
                </svg>
            </div>
        )
    }

    // Render switch code box
    const renderSwitchBox = (code, variant = 'default', isHighlighted = false) => {
        const bgClass = variant === 'start'
            ? 'bg-teal-500'
            : variant === 'end'
                ? 'bg-teal-600'
                : 'bg-dark-600'

        return (
            <div
                className={`px-4 py-2 rounded-lg ${bgClass} ${isHighlighted ? 'ring-2 ring-primary-400' : ''
                    } transition-all`}
            >
                <div className="flex gap-1.5">
                    {code.split('').map((digit, i) => (
                        <span
                            key={i}
                            className="w-6 h-7 bg-dark-700/50 rounded flex items-center justify-center 
                                text-white font-mono font-bold text-sm"
                        >
                            {digit}
                        </span>
                    ))}
                </div>
            </div>
        )
    }

    // Handle path selection
    const handleSelectPath = (pathIndex) => {
        if (disabled) return

        setSelectedPath(pathIndex)

        // The answer is the path (array of switch codes)
        const selectedOption = shuffledOptions[pathIndex]
        onAnswer(JSON.stringify(selectedOption))
    }

    // Preview the result of a path on hover
    const getPathPreview = (pathCodes) => {
        if (!pathCodes || !Array.isArray(pathCodes)) return startSequence
        return applySwitchPath(startSequence, pathCodes)
    }

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Instructions */}
            <p className="text-dark-300 text-center">
                Find the correct switch path that transforms the sequence
            </p>

            {/* Start Sequence */}
            <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {startSequence.map((shape, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        {renderShape(shape, 'md')}
                    </motion.div>
                ))}
            </motion.div>

            {/* Pipeline Visualization */}
            <motion.div
                className="relative py-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                {/* Funnel icon at top */}
                <div className="flex justify-center mb-4">
                    <div className="w-12 h-8 bg-dark-500 rounded-b-lg flex items-end justify-center pb-1">
                        <div className="w-4 h-3 border-l-2 border-r-2 border-b-2 border-dark-400 rounded-b"></div>
                    </div>
                </div>

                {/* First switch box */}
                {switches.length > 0 && (
                    <div className="flex justify-center mb-4">
                        {renderSwitchBox(switches[0]?.code || '0000', 'start')}
                    </div>
                )}

                {/* Middle row switches (branching paths) */}
                {switches.length > 1 && (
                    <div className="flex justify-center gap-4 my-4">
                        {/* Connection pipes */}
                        <div className="absolute left-1/2 -translate-x-1/2 -mt-4 flex items-center justify-center">
                            <div className="w-48 h-8 border-t-4 border-l-4 border-r-4 border-dark-500 rounded-t-lg"></div>
                        </div>

                        {switches.slice(1, -1).map((sw, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + index * 0.1 }}
                            >
                                {renderSwitchBox(sw.code)}
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Last switch box */}
                {switches.length > 1 && (
                    <div className="flex justify-center mt-4">
                        {renderSwitchBox(switches[switches.length - 1]?.code || '0000', 'end')}
                    </div>
                )}

                {/* Funnel at bottom */}
                <div className="flex justify-center mt-4">
                    <div className="w-12 h-8 bg-dark-500 rounded-t-lg flex items-start justify-center pt-1">
                        <div className="w-4 h-3 border-l-2 border-r-2 border-t-2 border-dark-400 rounded-t"></div>
                    </div>
                </div>
            </motion.div>

            {/* Target Sequence */}
            <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                {targetSequence.map((shape, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                    >
                        {renderShape(shape, 'md')}
                    </motion.div>
                ))}
            </motion.div>

            {/* Divider */}
            <div className="w-full max-w-md h-px bg-dark-600 my-2"></div>

            {/* Path Options */}
            <div>
                <p className="text-sm text-dark-400 text-center mb-4">
                    Select the correct switch path:
                </p>
                <div className="grid grid-cols-2 gap-4">
                    {shuffledOptions.map((pathCodes, index) => (
                        <motion.button
                            key={index}
                            className={`p-4 rounded-xl transition-all ${selectedPath === index
                                ? 'ring-2 ring-primary-500 bg-primary-500/20'
                                : 'glass hover:bg-dark-700'
                                }`}
                            onClick={() => handleSelectPath(index)}
                            onMouseEnter={() => setHoveredPath(index)}
                            onMouseLeave={() => setHoveredPath(null)}
                            disabled={disabled}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 + index * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="flex flex-col items-center gap-2">
                                <span className="text-xs text-dark-400 mb-1">Path {index + 1}</span>
                                <div className="flex flex-wrap gap-1 justify-center">
                                    {pathCodes.map((code, codeIdx) => (
                                        <span
                                            key={codeIdx}
                                            className="px-2 py-1 bg-dark-600 rounded text-xs font-mono text-white"
                                        >
                                            {code}
                                        </span>
                                    ))}
                                </div>

                                {/* Preview on hover */}
                                {hoveredPath === index && (
                                    <motion.div
                                        className="flex gap-1 mt-2"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        {getPathPreview(pathCodes).map((shape, i) => (
                                            <div key={i} className="w-6 h-6">
                                                {renderShape(shape, 'sm')}
                                            </div>
                                        ))}
                                    </motion.div>
                                )}
                            </div>
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default SwitchChallenge
