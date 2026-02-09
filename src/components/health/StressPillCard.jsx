import React, { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { subDays, parseISO } from 'date-fns'

export default function StressPillCard({ openModal }) {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchLogs()
    }, [])

    const fetchLogs = async () => {
        try {
            // Fetch slightly more to ensure good average
            const sevenDaysAgo = subDays(new Date(), 7).toISOString()
            const { data, error } = await supabase
                .from('stress_logs')
                .select('*')
                .gte('log_date', sevenDaysAgo.split('T')[0])
                .order('log_date', { ascending: false })

            if (error) throw error
            setLogs(data || [])
        } catch (err) {
            console.error('Error fetching stress preview:', err)
        } finally {
            setLoading(false)
        }
    }

    // Metrics Logic from StressGaugeMini
    const stats = useMemo(() => {
        if (!logs.length) return { avg: 0, level: 'Sin datos', color: '#888' }

        const sum = logs.reduce((acc, l) => acc + l.level, 0)
        let avg = Math.round((sum / logs.length) * 10) / 10
        if (logs.length === 0) avg = 0

        let level = 'Bajo'
        let color = '#4ADE80' // Success green
        if (avg > 3) { level = 'Medio'; color = '#FACC15' } // Warning yellow
        if (avg > 7) { level = 'Alto'; color = '#F87171' } // Error red

        return { avg, level, color }
    }, [logs])

    // Semicircle Bars
    const totalBars = 10
    const filledBars = Math.round(stats.avg)

    return (
        <motion.div
            layoutId="stress-card"
            onClick={openModal}
            className="bg-surface border border-border rounded-2xl p-5 cursor-pointer hover:shadow-card-hover transition-all group relative overflow-hidden h-full flex flex-col justify-between"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex justify-between items-start z-10">
                <div>
                    <h3 className="text-lg font-garamond font-semibold text-text-primary">Nivel de Estrés</h3>
                    <p className="text-xs text-text-secondary">Promedio Semanal</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center text-text-secondary group-hover:text-red-400 transition-colors">
                    <span className="text-xl">⚡</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center gap-4 z-10 w-full mb-4">
                {loading ? (
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="h-12 w-24 bg-surface-hover rounded-full mb-2"></div>
                    </div>
                ) : (
                    <>
                        <div className="relative w-[160px] h-[80px] flex items-end justify-center overflow-hidden scale-110">
                            <svg width="160" height="80" viewBox="0 0 200 110">
                                {Array.from({ length: totalBars }).map((_, i) => {
                                    const isActive = (i + 1) <= filledBars
                                    const rotation = (i * 18) - 90
                                    return (
                                        <g key={i} transform={`translate(100, 100) rotate(${rotation})`}>
                                            <rect
                                                x="-5"
                                                y="-90"
                                                width="10"
                                                height="40"
                                                rx="3"
                                                fill={isActive ? stats.color : 'rgba(255,255,255,0.05)'}
                                                className="transition-colors duration-500"
                                            />
                                        </g>
                                    )
                                })}
                            </svg>
                            <div className="absolute bottom-0 text-center mb-0">
                                <span className="text-4xl font-bold leading-none shadow-sm" style={{ color: stats.color }}>{stats.avg}</span>
                            </div>
                        </div>

                        <div className="text-center group-hover:scale-110 transition-transform">
                            <span className="text-xl font-bold capitalize block text-text-primary">
                                {stats.level}
                            </span>
                            <span className="text-xs text-text-secondary">Nivel Promedio</span>
                        </div>
                    </>
                )}
            </div>

            <div className="w-full z-10">
                <button className="w-full py-2 rounded-lg bg-surface-hover text-red-400 text-sm font-bold opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                    Registrar
                </button>
            </div>
        </motion.div>
    )
}
