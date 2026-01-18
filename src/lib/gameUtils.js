/**
 * Game Utility Functions
 * Shared utilities for game logic and option handling
 */

/**
 * Fisher-Yates shuffle algorithm
 * Randomly shuffles array elements ensuring correct answer isn't always first
 * @param {Array} array - Array to shuffle
 * @returns {Array} - Shuffled array (new array, doesn't mutate original)
 */
export const shuffleArray = (array) => {
    if (!Array.isArray(array) || array.length <= 1) return array

    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
}

/**
 * Apply a switch code to rearrange a sequence
 * Switch code "4231" means: new pos 1 ← old pos 4, new pos 2 ← old pos 2, etc.
 * @param {Array} sequence - Original sequence of 4 items
 * @param {string} switchCode - 4-digit code like "4231"
 * @returns {Array} - Rearranged sequence
 */
export const applySwitch = (sequence, switchCode) => {
    if (!sequence || sequence.length !== 4) {
        console.error('Sequence must have exactly 4 items')
        return sequence
    }

    if (!switchCode || !/^\d{4}$/.test(switchCode)) {
        console.error('Switch code must be exactly 4 digits')
        return sequence
    }

    const positions = switchCode.split('').map(Number)

    // Validate all positions are 1-4
    if (!positions.every(p => p >= 1 && p <= 4)) {
        console.error('Switch code digits must be 1-4')
        return sequence
    }

    // Apply the switch: new position i gets item from old position code[i]-1
    const newSequence = positions.map(pos => sequence[pos - 1])
    return newSequence
}

/**
 * Apply multiple switches in sequence
 * @param {Array} startSequence - Starting sequence
 * @param {Array<string>} switchCodes - Array of switch codes to apply in order
 * @returns {Array} - Final sequence after all switches
 */
export const applySwitchPath = (startSequence, switchCodes) => {
    let current = [...startSequence]
    for (const code of switchCodes) {
        current = applySwitch(current, code)
    }
    return current
}

/**
 * Check if a switch path produces the target sequence
 * @param {Array} startSequence - Starting sequence
 * @param {Array<string>} switchPath - Path of switch codes
 * @param {Array} targetSequence - Expected result
 * @returns {boolean}
 */
export const validateSwitchPath = (startSequence, switchPath, targetSequence) => {
    const result = applySwitchPath(startSequence, switchPath)
    return result.every((item, index) => item === targetSequence[index])
}

/**
 * Get grid column class based on grid size
 * @param {number} size - Number of columns
 * @returns {string} - Tailwind grid-cols class
 */
export const getGridColsClass = (size) => {
    const classMap = {
        2: 'grid-cols-2',
        3: 'grid-cols-3',
        4: 'grid-cols-4',
        5: 'grid-cols-5',
        6: 'grid-cols-6'
    }
    return classMap[size] || 'grid-cols-3'
}

/**
 * Generate random shape code for game generation
 * @param {Array<string>} shapes - Available shapes
 * @param {Array<string>} colors - Available colors
 * @returns {string} - Shape code like "circle-blue"
 */
export const generateRandomShapeCode = (shapes, colors) => {
    const shape = shapes[Math.floor(Math.random() * shapes.length)]
    const color = colors[Math.floor(Math.random() * colors.length)]
    return `${shape}-${color}`
}

// Default shapes and colors for games
export const GAME_SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'heart']
export const GAME_COLORS = ['blue', 'red', 'green', 'yellow', 'purple', 'orange', 'pink']

/**
 * Generate a unique shape code that's not in the exclude list
 */
export const generateUniqueShapeCode = (excludeList = [], shapes = GAME_SHAPES, colors = GAME_COLORS) => {
    let attempts = 0
    let code

    do {
        code = generateRandomShapeCode(shapes, colors)
        attempts++
    } while (excludeList.includes(code) && attempts < 100)

    return code
}
