import { motion } from 'framer-motion'
import Modal from '../ui/Modal'

/**
 * InstructionModal - Shows game instructions for first-time players
 */
const InstructionModal = ({
    isOpen,
    onClose,
    game,
    onStart
}) => {
    const handleStart = () => {
        onStart()
    }

    // Default instructions if none provided
    const getInstructionPoints = (gameSlug) => {
        const instructions = {
            'deductive-challenge': [
                'You will see a 3x3 grid with one missing piece',
                'Analyze patterns in rows, columns, and diagonals',
                'Look for relationships between shapes, colors, and positions',
                'Select the option that correctly completes the pattern',
                'Questions get progressively harder as you answer correctly'
            ],
            'inductive-challenge': [
                'You will see a sequence of elements (numbers, shapes, or symbols)',
                'Identify the underlying pattern or rule',
                'Predict what comes next in the sequence',
                'Look for transformations like rotation, scaling, or arithmetic progressions',
                'Difficulty increases as you improve'
            ]
        }

        return instructions[gameSlug] || [
            'Answer questions as quickly and accurately as possible',
            'Timer starts immediately when the game begins',
            'Questions are randomized and adaptive',
            'Difficulty increases based on your performance'
        ]
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`How to Play: ${game?.name}`}
            size="lg"
            closeOnOverlayClick={false}
        >
            <div className="space-y-6">
                {/* Game description */}
                <div className="p-4 bg-dark-800/50 rounded-xl">
                    <p className="text-dark-200 leading-relaxed">
                        {game?.instructions || game?.description}
                    </p>
                </div>

                {/* Instructions list */}
                <div>
                    <h3 className="text-sm font-medium text-dark-300 mb-3">Key Points:</h3>
                    <ul className="space-y-3">
                        {getInstructionPoints(game?.slug).map((point, index) => (
                            <motion.li
                                key={index}
                                className="flex items-start gap-3"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <span className="flex-shrink-0 w-6 h-6 rounded-full gradient-primary 
                               flex items-center justify-center text-xs font-bold text-white">
                                    {index + 1}
                                </span>
                                <span className="text-dark-200">{point}</span>
                            </motion.li>
                        ))}
                    </ul>
                </div>

                {/* Tips */}
                <div className="p-4 bg-primary-500/10 border border-primary-500/20 rounded-xl">
                    <div className="flex items-start gap-3">
                        <span className="text-xl">💡</span>
                        <div>
                            <h4 className="font-medium text-primary-400 mb-1">Pro Tip</h4>
                            <p className="text-sm text-dark-300">
                                Stay calm and focused. Accuracy is more important than speed.
                                Take a moment to fully understand each question before answering.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Checkbox for not showing again */}
                <div className="flex items-center gap-3 text-sm text-dark-400">
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>This message won't show again for this game</span>
                </div>

                {/* Start button */}
                <motion.button
                    className="w-full py-4 gradient-accent text-white font-semibold rounded-xl 
                     hover:shadow-glow-accent transition-shadow"
                    onClick={handleStart}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    I'm Ready - Start Game!
                </motion.button>
            </div>
        </Modal>
    )
}

export default InstructionModal
