import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../stores/authStore'

/**
 * Landing Page - Public homepage with hero section and game descriptions
 */
const Landing = () => {
    const { user } = useAuthStore()

    const games = [
        {
            icon: '🧩',
            name: 'Deductive Challenge',
            description: 'Test your logical reasoning by identifying missing elements in patterns. Perfect for practicing analytical thinking.',
            color: 'from-blue-500 to-indigo-600'
        },
        {
            icon: '🔢',
            name: 'Inductive Challenge',
            description: 'Identify patterns in sequences and predict what comes next. Great for abstract reasoning skills.',
            color: 'from-purple-500 to-pink-600'
        }
    ]

    const features = [
        { icon: '⚡', title: 'Adaptive Difficulty', description: 'Questions get harder as you improve' },
        { icon: '📊', title: 'Detailed Analytics', description: 'Track your progress and accuracy trends' },
        { icon: '🎯', title: 'Exam Mode', description: 'Simulate real assessment conditions' },
        { icon: '🔄', title: 'Resume Sessions', description: 'Pick up where you left off' }
    ]

    return (
        <div className="min-h-screen pt-16">
            {/* Hero Section */}
            <section className="relative overflow-hidden py-20 lg:py-32">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-900/50 via-dark-900 to-dark-900" />
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl" />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className="inline-block px-4 py-2 rounded-full bg-primary-500/20 
                             text-primary-400 text-sm font-medium mb-6">
                                🚀 Level Up Your Cognitive Skills
                            </span>
                        </motion.div>

                        <motion.h1
                            className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                        >
                            Master MNC
                            <span className="text-gradient"> Assessments</span>
                        </motion.h1>

                        <motion.p
                            className="text-xl text-dark-300 max-w-2xl mx-auto mb-10"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                        >
                            Practice cognitive assessment games used by top companies like
                            McKinsey, BCG, and Bain. Improve your reasoning skills with
                            adaptive challenges and detailed analytics.
                        </motion.p>

                        <motion.div
                            className="flex flex-col sm:flex-row gap-4 justify-center"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                        >
                            <Link
                                to={user ? '/dashboard' : '/register'}
                                className="px-8 py-4 gradient-accent text-white font-semibold 
                         rounded-xl shadow-lg hover:shadow-glow-accent 
                         transition-all transform hover:scale-105"
                            >
                                Start Practicing Free
                            </Link>
                            <Link
                                to="/login"
                                className="px-8 py-4 glass text-white font-semibold rounded-xl
                         hover:bg-dark-700 transition-all"
                            >
                                Already a member? Login
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Games Section */}
            <section className="py-20 bg-dark-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                            Our Cognitive Games
                        </h2>
                        <p className="text-dark-400 max-w-xl mx-auto">
                            Practice the exact same game types used in MNC hiring assessments
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {games.map((game, index) => (
                            <motion.div
                                key={game.name}
                                className="glass rounded-2xl p-8 hover-lift"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.color}
                               flex items-center justify-center text-3xl mb-6`}>
                                    {game.icon}
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-3">{game.name}</h3>
                                <p className="text-dark-300 leading-relaxed">{game.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-dark-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                            Why Choose Gameify?
                        </h2>
                        <p className="text-dark-400 max-w-xl mx-auto">
                            Everything you need to ace your cognitive assessments
                        </p>
                    </motion.div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                className="text-center p-6"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className="text-4xl mb-4">{feature.icon}</div>
                                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                                <p className="text-dark-400 text-sm">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-br from-primary-900/50 to-dark-900">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
                            Ready to Start Practicing?
                        </h2>
                        <p className="text-dark-300 mb-8">
                            Join thousands of candidates preparing for their dream jobs
                        </p>
                        <Link
                            to={user ? '/dashboard' : '/register'}
                            className="inline-block px-10 py-4 gradient-accent text-white font-semibold 
                       rounded-xl shadow-lg hover:shadow-glow-accent 
                       transition-all transform hover:scale-105 text-lg"
                        >
                            Get Started Now →
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-dark-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">🧠</span>
                            <span className="text-lg font-bold text-white">Gameify</span>
                        </div>
                        <p className="text-dark-400 text-sm">
                            © 2026 Gameify. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Landing
