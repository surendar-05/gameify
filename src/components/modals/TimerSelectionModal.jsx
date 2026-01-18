import { useState } from 'react'
import { motion } from 'framer-motion'
import Modal from '../ui/Modal'

/**
 * TimerSelectionModal - Modal for selecting game timer duration
 */
const TimerSelectionModal = ({
    isOpen,
    onClose,
    game,
    onSelect,
    showModeSelection = true
}) => {
    const [selectedDuration, setSelectedDuration] = useState(null)
    const [mode, setMode] = useState('practice')

    const timerOptions = [
        { value: 5, label: '5 min', description: 'Quick practice' },
        { value: 10, label: '10 min', description: 'Standard session' },
        { value: 20, label: '20 min', description: 'In-depth practice' }
    ]

    const handleStart = () => {
        if (selectedDuration) {
            onSelect(selectedDuration, mode)
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Start Game" size="md">
            <div className="space-y-6">
                {/* Game info */}
                <div className="flex items-center gap-4 p-4 bg-dark-800/50 rounded-xl">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-xl">
                        {game?.icon || '🎮'}
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">{game?.name}</h3>
                        <p className="text-sm text-dark-400">{game?.short_description}</p>
                    </div>
                </div>

                {/* Mode selection */}
                {showModeSelection && (
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                            Game Mode
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                className={`p-4 rounded-xl border-2 transition-all ${mode === 'practice'
                                        ? 'border-primary-500 bg-primary-500/10'
                                        : 'border-dark-600 bg-dark-800/50 hover:border-dark-500'
                                    }`}
                                onClick={() => setMode('practice')}
                            >
                                <div className="text-center">
                                    <span className="text-2xl mb-2">📝</span>
                                    <p className="font-medium text-white">Practice</p>
                                    <p className="text-xs text-dark-400">See explanations</p>
                                </div>
                            </button>
                            <button
                                className={`p-4 rounded-xl border-2 transition-all ${mode === 'exam'
                                        ? 'border-accent-500 bg-accent-500/10'
                                        : 'border-dark-600 bg-dark-800/50 hover:border-dark-500'
                                    }`}
                                onClick={() => setMode('exam')}
                            >
                                <div className="text-center">
                                    <span className="text-2xl mb-2">🎯</span>
                                    <p className="font-medium text-white">Exam</p>
                                    <p className="text-xs text-dark-400">No hints</p>
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {/* Timer selection */}
                <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                        Session Duration
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                        {timerOptions.map((option) => (
                            <motion.button
                                key={option.value}
                                className={`p-4 rounded-xl border-2 transition-all ${selectedDuration === option.value
                                        ? 'border-primary-500 bg-primary-500/10'
                                        : 'border-dark-600 bg-dark-800/50 hover:border-dark-500'
                                    }`}
                                onClick={() => setSelectedDuration(option.value)}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <p className="text-lg font-bold text-white">{option.label}</p>
                                <p className="text-xs text-dark-400">{option.description}</p>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Start button */}
                <button
                    className={`w-full py-4 rounded-xl font-semibold transition-all ${selectedDuration
                            ? 'gradient-primary text-white hover:shadow-glow'
                            : 'bg-dark-700 text-dark-400 cursor-not-allowed'
                        }`}
                    onClick={handleStart}
                    disabled={!selectedDuration}
                >
                    {selectedDuration ? 'Start Game' : 'Select Duration'}
                </button>
            </div>
        </Modal>
    )
}

export default TimerSelectionModal
