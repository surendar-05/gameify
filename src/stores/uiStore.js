import { create } from 'zustand'

/**
 * UI Store - Manages UI state like modals, loading states, and notifications
 */
export const useUIStore = create((set) => ({
    // Modal states
    isTimerModalOpen: false,
    isInstructionModalOpen: false,
    isResultModalOpen: false,

    // Selected game for modals
    selectedGame: null,

    // Loading states
    isPageLoading: false,
    loadingMessage: '',

    // Notifications
    notification: null, // { type: 'success' | 'error' | 'info', message: string }

    // Modal actions
    openTimerModal: (game) => set({
        isTimerModalOpen: true,
        selectedGame: game
    }),

    closeTimerModal: () => set({
        isTimerModalOpen: false
    }),

    openInstructionModal: (game) => set({
        isInstructionModalOpen: true,
        selectedGame: game
    }),

    closeInstructionModal: () => set({
        isInstructionModalOpen: false
    }),

    openResultModal: () => set({
        isResultModalOpen: true
    }),

    closeResultModal: () => set({
        isResultModalOpen: false
    }),

    // Loading actions
    setPageLoading: (isLoading, message = '') => set({
        isPageLoading: isLoading,
        loadingMessage: message
    }),

    // Notification actions
    showNotification: (type, message, duration = 3000) => {
        set({ notification: { type, message } })

        // Auto-dismiss notification
        if (duration > 0) {
            setTimeout(() => {
                set({ notification: null })
            }, duration)
        }
    },

    clearNotification: () => set({ notification: null }),

    // Reset all UI state
    resetUI: () => set({
        isTimerModalOpen: false,
        isInstructionModalOpen: false,
        isResultModalOpen: false,
        selectedGame: null,
        isPageLoading: false,
        loadingMessage: '',
        notification: null
    })
}))
