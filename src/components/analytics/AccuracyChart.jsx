import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'

/**
 * AccuracyChart - Line chart showing accuracy trend over recent games
 */
const AccuracyChart = ({ data, title = 'Accuracy Trend' }) => {
    // Custom tooltip
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="glass rounded-lg p-3">
                    <p className="text-white font-medium">Game {payload[0].payload.game}</p>
                    <p className="text-primary-400">Accuracy: {payload[0].value}%</p>
                </div>
            )
        }
        return null
    }

    if (!data || data.length === 0) {
        return (
            <motion.div
                className="glass rounded-xl p-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
                <div className="h-48 flex items-center justify-center text-dark-400">
                    <div className="text-center">
                        <p className="text-4xl mb-2">📊</p>
                        <p>Play some games to see your progress!</p>
                    </div>
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            className="glass rounded-xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis
                            dataKey="game"
                            stroke="#64748b"
                            fontSize={12}
                            tickLine={false}
                        />
                        <YAxis
                            domain={[0, 100]}
                            stroke="#64748b"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                            type="monotone"
                            dataKey="accuracy"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }}
                            activeDot={{ r: 6, fill: '#60a5fa' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    )
}

export default AccuracyChart
