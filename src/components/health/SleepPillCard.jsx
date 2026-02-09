import React, { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { subDays, format, parseISO, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'

export default function SleepPillCard({ openModal }) {
    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchSessions()
    }, [])

    const fetchSessions = async () => {
        try {
            const sevenDaysAgo = subDays(new Date(), 7).toISOString()
            const { data, error } = await supabase
                .from('sleep_sessions')
                .select('*')
                .eq('user_id', '33cd079b-fec6-451a-af8d-a82dd060832c')
                .gte('session_date', sevenDaysAgo.split('T')[0])
                .order('session_date', { ascending: false })

            if (error) throw error
            setSessions(data || [])
        } catch (err) {
            console.error('Error fetching sleep preview:', err)
        } finally {
            setLoading(false)
        }
    }

    // Metrics Logic from SleepGaugeMini
    const metrics = useMemo(() => {
        const last7 = sessions.slice(0, 7)
        if (!last7.length) return { avgQuality: 0, avgDurationMin: 0, chartData: [] }

        const totalQuality = last7.reduce((acc, s) => acc + s.quality_score, 0)
        const avgQuality = Math.round(totalQuality / last7.length)

        let totalDurationMin = 0
        const reversedSessions = [...last7].reverse()
        const today = new Date()
        const days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i))

        const finalBars = days.map(day => {
            const session = reversedSessions.find(s => isSameDay(parseISO(s.session_date), day))
            if (session) {
                const start = new Date(session.start_time)
                const end = new Date(session.end_time)
                const durMin = (end - start) / (1000 * 60)
                totalDurationMin += durMin
                return {
                    day: format(day, 'EEE', { locale: es }),
                    quality: session.quality_score,
                    duration: durMin
                }
            }
            return { day: format(day, 'EEE', { locale: es }), quality: 0, duration: 0 }
        })

        const avgDurationMin = last7.length > 0 ? Math.round(totalDurationMin / last7.length) : 0
        return { avgQuality, avgDurationMin, chartData: finalBars }
    }, [sessions])

    const formatDuration = (min) => {
        const h = Math.floor(min / 60)
        const m = min % 60
        return `${h}h ${m}m`
    }

    // Gauge constants
    const radius = 70
    const stroke = 12
    const normalizedRadius = radius - stroke * 2
    const circumference = normalizedRadius * 2 * Math.PI
    const strokeDashoffset = circumference - (metrics.avgQuality / 100) * circumference

    return (
        <motion.div
            layoutId="sleep-card"
            onClick={openModal}
            className="bg-surface border border-border rounded-2xl p-5 cursor-pointer hover:shadow-card-hover transition-all group relative overflow-hidden h-full flex flex-col justify-between"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex justify-between items-start z-10">
                <div>
                    <h3 className="text-lg font-garamond font-semibold text-text-primary">Monitor de Sueño</h3>
                    <p className="text-xs text-text-secondary">Calidad Promedio</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center text-text-secondary group-hover:text-blue-400 transition-colors">
                    <span className="text-xl">🌙</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col items-center justify-center gap-4 z-10">
                {loading ? (
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="h-24 w-24 rounded-full border-4 border-surface-hover mb-2"></div>
                    </div>
                ) : (
                    <>
                        <div className="relative flex flex-col items-center justify-center scale-90 sm:scale-100 -mt-4">
                            <svg height={radius * 2} width={radius * 2} className="rotate-[-90deg]">
                                <circle stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius} fill="transparent" />
                                <circle
                                    stroke="url(#gradientSleepCard)"
                                    strokeWidth={stroke}
                                    strokeDasharray={circumference + ' ' + circumference}
                                    style={{ strokeDashoffset, transition: 'stroke-dashoffset 1s ease-out' }}
                                    strokeLinecap="round"
                                    r={normalizedRadius}
                                    cx={radius}
                                    cy={radius}
                                    fill="transparent"
                                />
                                <defs>
                                    <linearGradient id="gradientSleepCard" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#4A90E2" />
                                        <stop offset="100%" stopColor="#9B59B6" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center flex-col">
                                <span className="text-4xl font-bold font-inter leading-none text-text-primary mb-1">
                                    {metrics.avgQuality}<span className="text-lg">%</span>
                                </span>
                            </div>
                        </div>

                        {/* Mini Hypnogram & Duration */}
                        <div className="w-full flex items-end justify-between px-4 gap-4 mt-[-10px]">
                            <div className="flex flex-col items-start">
                                <span className="text-2xl font-bold text-text-primary leading-none">
                                    {formatDuration(metrics.avgDurationMin)}
                                </span>
                                <span className="text-xs text-text-secondary">promedio</span>
                            </div>

                            <div className="flex items-end gap-1 h-[40px] flex-1 justify-end">
                                {metrics.chartData.map((bar, i) => (
                                    <div
                                        key={i}
                                        className="w-[8px] bg-surface-hover rounded-t-[2px] transition-all hover:bg-blue-400 relative group"
                                        style={{ height: `${Math.max(bar.quality * 0.4, 10)}%` }}
                                    >
                                        <div className="opacity-0 group-hover:opacity-100 absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-1.5 py-0.5 bg-black/80 text-white text-[9px] rounded whitespace-nowrap pointer-events-none z-20">
                                            {bar.day}: {bar.quality}%
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>

            <div className="w-full z-10">
                <button className="w-full py-2 rounded-lg bg-surface-hover text-blue-400 text-sm font-bold opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                    Registrar
                </button>
            </div>
        </motion.div>
    )
}
