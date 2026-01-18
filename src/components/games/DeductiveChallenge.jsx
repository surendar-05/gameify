import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { shuffleArray, getGridColsClass } from '../../lib/gameUtils'

/**
 * DeductiveChallenge - Grid-based pattern recognition game
 * Players must identify the missing piece in a 3x3 grid pattern
 */
const DeductiveChallenge = ({ question, onAnswer, disabled }) => {
    const [selectedAnswer, setSelectedAnswer] = useState(null)

    // Parse question data
    const questionData = question?.question_data || {}
    const grid = questionData.grid || []
    const rawOptions = questionData.options || []

    // Shuffle options on mount (memoized to prevent re-shuffle on re-render)
    const options = useMemo(() => {
        return shuffleArray(rawOptions)
    }, [question?.id])

    // Calculate grid dimensions dynamically
    const gridSize = grid.length > 0 ? grid[0].length : 3
    const gridColsClass = getGridColsClass(gridSize)

    // Adjust max-width based on grid size
    const gridMaxWidth = gridSize <= 3 ? 'max-w-xs' : gridSize === 4 ? 'max-w-sm' : 'max-w-md'

    // Shape renderer
    const renderShape = (shapeCode, size = 'md') => {
        if (!shapeCode || shapeCode === '?') {
            return (
                <div className={`flex items-center justify-center ${size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12'
                    }`}>
                    <span className="text-2xl text-dark-400">?</span>
                </div>
            )
        }

        // Parse shape code (format: shape-color or shape-size-color)
        const parts = shapeCode.split('-')
        const shape = parts[0]
        const color = parts.length === 2 ? parts[1] : parts[2]
        const sizeModifier = parts.length === 3 ? parts[1] : null

        // Color mapping
        const colorMap = {
            blue: '#3b82f6',
            red: '#ef4444',
            green: '#22c55e',
            yellow: '#eab308',
            purple: '#a855f7',
            orange: '#f97316',
            pink: '#ec4899'
        }

        const fillColor = colorMap[color] || '#64748b'

        // Size based on modifier and container
        const dimensions = {
            sm: { container: 'w-8 h-8', shape: 24 },
            md: { container: 'w-12 h-12', shape: 36 },
            lg: { container: 'w-16 h-16', shape: 48 }
        }

        let shapeSize = dimensions[size].shape
        if (sizeModifier === 'small') shapeSize *= 0.6
        if (sizeModifier === 'large') shapeSize *= 1.2

        // Render shape SVG
        const renderSVGShape = () => {
            const center = dimensions[size].shape / 2

            switch (shape) {
                case 'circle':
                    return (
                        <circle
                            cx={center}
                            cy={center}
                            r={shapeSize / 2.5}
                            fill={fillColor}
                        />
                    )
                case 'square':
                    const squareSize = shapeSize / 1.5
                    return (
                        <rect
                            x={center - squareSize / 2}
                            y={center - squareSize / 2}
                            width={squareSize}
                            height={squareSize}
                            fill={fillColor}
                        />
                    )
                case 'triangle':
                    const h = shapeSize / 1.5
                    const w = shapeSize / 1.5
                    return (
                        <polygon
                            points={`${center},${center - h / 2} ${center - w / 2},${center + h / 2} ${center + w / 2},${center + h / 2}`}
                            fill={fillColor}
                        />
                    )
                case 'star':
                    return (
                        <text
                            x={center}
                            y={center + 5}
                            textAnchor="middle"
                            fontSize={shapeSize / 1.5}
                            fill={fillColor}
                        >
                            ★
                        </text>
                    )
                case 'heart':
                    return (
                        <text
                            x={center}
                            y={center + 5}
                            textAnchor="middle"
                            fontSize={shapeSize / 1.5}
                            fill={fillColor}
                        >
                            ♥
                        </text>
                    )
                case 'diamond':
                    const dSize = shapeSize / 1.5
                    return (
                        <polygon
                            points={`${center},${center - dSize / 2} ${center + dSize / 2},${center} ${center},${center + dSize / 2} ${center - dSize / 2},${center}`}
                            fill={fillColor}
                        />
                    )
                default:
                    // For numbers or text
                    return (
                        <text
                            x={center}
                            y={center + 6}
                            textAnchor="middle"
                            fontSize={shapeSize / 2}
                            fill={fillColor || '#ffffff'}
                            fontWeight="bold"
                        >
                            {shapeCode}
                        </text>
                    )
            }
        }

        return (
            <div className={`flex items-center justify-center ${dimensions[size].container}`}>
                <svg width={dimensions[size].shape} height={dimensions[size].shape}>
                    {renderSVGShape()}
                </svg>
            </div>
        )
    }

    // Handle answer selection
    const handleSelect = (answer) => {
        if (disabled) return
        setSelectedAnswer(answer)
        onAnswer(answer)
    }

    return (
        <div className="flex flex-col items-center gap-8">
            {/* Instructions */}
            <p className="text-dark-300 text-center">
                Find the missing piece that completes the pattern
            </p>

            {/* Grid */}
            <motion.div
                className={`game-grid ${gridColsClass} ${gridMaxWidth}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                {grid.map((row, rowIndex) => (
                    row.map((cell, colIndex) => (
                        <motion.div
                            key={`${rowIndex}-${colIndex}`}
                            className={`game-cell ${cell === '?' ? 'bg-primary-500/20 border-2 border-primary-500/50 border-dashed' : ''
                                }`}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: (rowIndex * gridSize + colIndex) * 0.05 }}
                        >
                            {renderShape(cell, 'md')}
                        </motion.div>
                    ))
                ))}
            </motion.div>

            {/* Options */}
            <div>
                <p className="text-sm text-dark-400 text-center mb-4">Select the correct answer:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {options.map((option, index) => (
                        <motion.button
                            key={index}
                            className={`game-cell p-4 ${selectedAnswer === option
                                ? 'ring-2 ring-primary-500 bg-primary-500/20'
                                : 'hover:bg-dark-700'
                                }`}
                            onClick={() => handleSelect(option)}
                            disabled={disabled}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {renderShape(option, 'lg')}
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default DeductiveChallenge
