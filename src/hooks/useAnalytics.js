import { useState, useEffect, useCallback } from 'react'
import { useAuthStore } from '../stores/authStore'
import { supabase } from '../lib/supabase'

/**
 * useAnalytics - Hook for fetching and calculating user analytics
 */
export const useAnalytics = () => {
    const { user } = useAuthStore()
    const [analytics, setAnalytics] = useState({
        games: [],
        totalGamesPlayed: 0,
        overallAccuracy: 0,
        dailyStreak: 0,
        recentAttempts: [],
        accuracyTrend: [],
        isLoading: true
    })

    // Fetch all analytics data
    const fetchAnalytics = useCallback(async () => {
        if (!user) return

        try {
            // Fetch user profile for streak
            const { data: profile } = await supabase
                .from('profiles')
                .select('daily_streak, total_games_played')
                .eq('id', user.id)
                .single()

            // Fetch all games with user's meta data
            const { data: games } = await supabase
                .from('games')
                .select(`
          *,
          user_game_meta!left (
            best_score,
            best_accuracy,
            total_attempts,
            total_time_played,
            last_played_at
          )
        `)
                .eq('is_active', true)
                .eq('user_game_meta.user_id', user.id)
                .order('sort_order')

            // Fetch recent attempts for trend data
            const { data: recentAttempts } = await supabase
                .from('attempts')
                .select('*')
                .eq('user_id', user.id)
                .eq('is_completed', true)
                .order('completed_at', { ascending: false })
                .limit(20)

            // Calculate accuracy trend (last 10 completed games)
            const accuracyTrend = recentAttempts
                ?.slice(0, 10)
                .reverse()
                .map((attempt, index) => ({
                    game: index + 1,
                    accuracy: attempt.accuracy || 0,
                    date: attempt.completed_at
                })) || []

            // Calculate overall accuracy
            const completedAttempts = recentAttempts?.filter(a => a.is_completed) || []
            const overallAccuracy = completedAttempts.length > 0
                ? (completedAttempts.reduce((sum, a) => sum + (a.accuracy || 0), 0) / completedAttempts.length).toFixed(1)
                : 0

            // Process games with user meta
            const processedGames = games?.map(game => ({
                ...game,
                bestScore: game.user_game_meta?.[0]?.best_score || 0,
                bestAccuracy: game.user_game_meta?.[0]?.best_accuracy || 0,
                totalAttempts: game.user_game_meta?.[0]?.total_attempts || 0,
                lastPlayed: game.user_game_meta?.[0]?.last_played_at
            })) || []

            setAnalytics({
                games: processedGames,
                totalGamesPlayed: profile?.total_games_played || 0,
                overallAccuracy: parseFloat(overallAccuracy),
                dailyStreak: profile?.daily_streak || 0,
                recentAttempts: recentAttempts || [],
                accuracyTrend,
                isLoading: false
            })
        } catch (error) {
            console.error('Error fetching analytics:', error)
            setAnalytics(prev => ({ ...prev, isLoading: false }))
        }
    }, [user])

    // Fetch on mount and when user changes
    useEffect(() => {
        fetchAnalytics()
    }, [fetchAnalytics])

    // Get stats for a specific game
    const getGameStats = useCallback((gameId) => {
        const game = analytics.games.find(g => g.id === gameId)
        if (!game) return null

        const gameAttempts = analytics.recentAttempts.filter(a => a.game_id === gameId)

        return {
            bestScore: game.bestScore,
            bestAccuracy: game.bestAccuracy,
            totalAttempts: game.totalAttempts,
            lastPlayed: game.lastPlayed,
            recentAccuracy: gameAttempts.length > 0
                ? (gameAttempts.slice(0, 5).reduce((sum, a) => sum + (a.accuracy || 0), 0) / Math.min(gameAttempts.length, 5)).toFixed(1)
                : 0,
            trend: calculateTrend(gameAttempts.slice(0, 5))
        }
    }, [analytics])

    // Calculate improvement trend
    const calculateTrend = (attempts) => {
        if (attempts.length < 2) return 'neutral'

        const recent = attempts.slice(0, Math.ceil(attempts.length / 2))
        const older = attempts.slice(Math.ceil(attempts.length / 2))

        const recentAvg = recent.reduce((sum, a) => sum + (a.accuracy || 0), 0) / recent.length
        const olderAvg = older.reduce((sum, a) => sum + (a.accuracy || 0), 0) / older.length

        if (recentAvg > olderAvg + 5) return 'up'
        if (recentAvg < olderAvg - 5) return 'down'
        return 'neutral'
    }

    return {
        ...analytics,
        refetch: fetchAnalytics,
        getGameStats
    }
}
