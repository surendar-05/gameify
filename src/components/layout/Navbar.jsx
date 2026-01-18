import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../stores/authStore'

/**
 * Navbar - Main navigation component with auth awareness
 */
const Navbar = () => {
    const { user, logout } = useAuthStore()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = async () => {
        await logout()
        navigate('/')
    }

    // Don't show full navbar during gameplay
    const isGamePage = location.pathname.startsWith('/game/')

    if (isGamePage) {
        return (
            <nav className="fixed top-0 left-0 right-0 z-50 glass">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to="/dashboard" className="flex items-center gap-2">
                            <span className="text-2xl">🧠</span>
                            <span className="text-xl font-bold text-white">Gameify</span>
                        </Link>
                    </div>
                </div>
            </nav>
        )
    }

    return (
        <motion.nav
            className="fixed top-0 left-0 right-0 z-50 glass"
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <motion.span
                            className="text-2xl"
                            whileHover={{ rotate: 20 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                        >
                            🧠
                        </motion.span>
                        <span className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors">
                            Gameify
                        </span>
                    </Link>

                    {/* Navigation Links */}
                    <div className="flex items-center gap-4">
                        {user ? (
                            <>
                                <Link
                                    to="/dashboard"
                                    className={`px-4 py-2 rounded-lg transition-colors ${location.pathname === '/dashboard'
                                            ? 'bg-primary-500/20 text-primary-400'
                                            : 'text-dark-200 hover:text-white hover:bg-dark-700'
                                        }`}
                                >
                                    Dashboard
                                </Link>

                                <div className="flex items-center gap-3 ml-4">
                                    <div className="text-right hidden sm:block">
                                        <p className="text-sm text-white font-medium">
                                            {user.email}
                                        </p>
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        className="px-4 py-2 text-sm font-medium text-dark-200 hover:text-white 
                             bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="px-4 py-2 text-dark-200 hover:text-white transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-2 bg-primary-500 hover:bg-primary-600 
                           text-white font-medium rounded-lg transition-colors"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </motion.nav>
    )
}

export default Navbar
