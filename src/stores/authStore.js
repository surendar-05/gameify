import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '../lib/supabase'

/**
 * Auth Store - Manages authentication state
 * Uses Zustand with persist middleware for session persistence
 */
export const useAuthStore = create(
    persist(
        (set, get) => ({
            // State
            user: null,
            session: null,
            profile: null,
            isLoading: true,
            error: null,

            // Initialize auth state - called on app load
            initialize: async () => {
                try {
                    set({ isLoading: true, error: null })

                    // Get current session
                    const { data: { session }, error: sessionError } = await supabase.auth.getSession()

                    if (sessionError) throw sessionError

                    if (session) {
                        // Fetch user profile
                        const { data: profile, error: profileError } = await supabase
                            .from('profiles')
                            .select('*')
                            .eq('id', session.user.id)
                            .single()

                        if (profileError && profileError.code !== 'PGRST116') {
                            console.error('Profile fetch error:', profileError)
                        }

                        set({
                            user: session.user,
                            session,
                            profile: profile || null,
                            isLoading: false
                        })
                    } else {
                        set({ user: null, session: null, profile: null, isLoading: false })
                    }

                    // Listen for auth state changes
                    supabase.auth.onAuthStateChange(async (event, session) => {
                        if (event === 'SIGNED_IN' && session) {
                            const { data: profile } = await supabase
                                .from('profiles')
                                .select('*')
                                .eq('id', session.user.id)
                                .single()

                            set({ user: session.user, session, profile: profile || null })
                        } else if (event === 'SIGNED_OUT') {
                            set({ user: null, session: null, profile: null })
                        }
                    })
                } catch (error) {
                    console.error('Auth initialization error:', error)
                    set({ error: error.message, isLoading: false })
                }
            },

            // Login with email and password
            login: async (email, password) => {
                try {
                    set({ isLoading: true, error: null })

                    const { data, error } = await supabase.auth.signInWithPassword({
                        email,
                        password
                    })

                    if (error) throw error

                    // Fetch profile after login
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', data.user.id)
                        .single()

                    set({
                        user: data.user,
                        session: data.session,
                        profile: profile || null,
                        isLoading: false
                    })

                    return { success: true }
                } catch (error) {
                    set({ error: error.message, isLoading: false })
                    return { success: false, error: error.message }
                }
            },

            // Register new user
            register: async (email, password, fullName) => {
                try {
                    set({ isLoading: true, error: null })

                    const { data, error } = await supabase.auth.signUp({
                        email,
                        password,
                        options: {
                            data: {
                                full_name: fullName
                            }
                        }
                    })

                    if (error) throw error

                    // Note: Profile is created automatically via database trigger
                    set({
                        user: data.user,
                        session: data.session,
                        isLoading: false
                    })

                    return { success: true }
                } catch (error) {
                    set({ error: error.message, isLoading: false })
                    return { success: false, error: error.message }
                }
            },

            // Logout
            logout: async () => {
                try {
                    set({ isLoading: true, error: null })

                    const { error } = await supabase.auth.signOut()
                    if (error) throw error

                    set({
                        user: null,
                        session: null,
                        profile: null,
                        isLoading: false
                    })

                    return { success: true }
                } catch (error) {
                    set({ error: error.message, isLoading: false })
                    return { success: false, error: error.message }
                }
            },

            // Update profile
            updateProfile: async (updates) => {
                try {
                    const { user } = get()
                    if (!user) throw new Error('Not authenticated')

                    const { data, error } = await supabase
                        .from('profiles')
                        .update(updates)
                        .eq('id', user.id)
                        .select()
                        .single()

                    if (error) throw error

                    set({ profile: data })
                    return { success: true }
                } catch (error) {
                    return { success: false, error: error.message }
                }
            },

            // Clear error
            clearError: () => set({ error: null })
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                // Only persist essential data, not loading states
                user: state.user,
                profile: state.profile
            })
        }
    )
)
