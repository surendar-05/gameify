import { useEffect, useRef, useCallback } from 'react'
import { useGameStore } from '../stores/gameStore'

/**
 * useTimer - Custom hook for managing game timer
 * Handles countdown, pause/resume, and completion callbacks
 */
export const useTimer = (onComplete) => {
    const intervalRef = useRef(null)

    const {
        timeRemaining,
        isTimerRunning,
        startTimer,
        pauseTimer,
        tick
    } = useGameStore()

    // Set up interval for timer
    useEffect(() => {
        if (isTimerRunning) {
            intervalRef.current = setInterval(() => {
                tick()
            }, 1000)
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [isTimerRunning, tick])

    // Check for completion
    useEffect(() => {
        if (timeRemaining === 0 && onComplete) {
            onComplete()
        }
    }, [timeRemaining, onComplete])

    // Format time as MM:SS
    const formatTime = useCallback((seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }, [])

    // Calculate progress percentage
    const timerDuration = useGameStore.getState().timerDuration
    const progress = timerDuration > 0
        ? ((timerDuration - timeRemaining) / timerDuration) * 100
        : 0

    return {
        timeRemaining,
        formattedTime: formatTime(timeRemaining),
        isRunning: isTimerRunning,
        progress,
        start: startTimer,
        pause: pauseTimer,
        // Get warning state (last 60 seconds)
        isWarning: timeRemaining <= 60 && timeRemaining > 0,
        // Get critical state (last 10 seconds)
        isCritical: timeRemaining <= 10 && timeRemaining > 0
    }
}
