import React, { useMemo } from 'react'
import { COLORS } from '../../../styles/theme'
import { subDays, format, parseISO, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'

export default function SleepGaugeMini({ sessions = [] }) {
    // 1. Calculate Metrics
    const metrics = useMemo(() => {
        // Last 7 Days
        const last7 = sessions.slice(0, 7) // Assumes sessions are ordered DESC by date
        if (!last7.length) return { avgQuality: 0, avgDurationMin: 0, chartData: [] }

        // Avg Quality
        const totalQuality = last7.reduce((acc, s) => acc + s.quality_score, 0)
        const avgQuality = Math.round(totalQuality / last7.length)

        // Avg Duration
        let totalDurationMin = 0
        const chartData = []

        // Reverse for chart (oldest -> newest)
        const reversedSessions = [...last7].reverse()

        // Ensure 7 bars even if less data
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
            return {
                day: format(day, 'EEE', { locale: es }),
                quality: 0,
                duration: 0
            }
        })

        const avgDurationMin = last7.length > 0 ? Math.round(totalDurationMin / last7.length) : 0

        return { avgQuality, avgDurationMin, chartData: finalBars }
    }, [sessions])

    // Format duration
    const formatDuration = (min) => {
        const h = Math.floor(min / 60)
        const m = min % 60
        return `${h}h ${m}m`
    }

    // Gauge Circle
    const radius = 70 // Significantly larger
    const stroke = 12
    const normalizedRadius = radius - stroke * 2
    const circumference = normalizedRadius * 2 * Math.PI
    const strokeDashoffset = circumference - (metrics.avgQuality / 100) * circumference

    return (
        <div className="flex flex-col items-center gap-6 h-full p-2 justify-center"> {/* Stack vertically for better use of height */}
            {/* Gauge */}
            <div className="relative flex flex-col items-center justify-center">
                <svg
                    height={radius * 2}
                    width={radius * 2}
                    className="rotate-[-90deg]"
                >
                    <circle
                        stroke="#3A3A3A"
                        strokeWidth={stroke}
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                        fill="transparent"
                    />
                    <circle
                        stroke="url(#gradientSleep)"
                        strokeWidth={stroke}
                        strokeDasharray={circumference + ' ' + circumference}
                        style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-out' }}
                        strokeLinecap="round"
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                        fill="transparent"
                    />
                    <defs>
                        <linearGradient id="gradientSleep" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#4A90E2" />
                            <stop offset="100%" stopColor="#9B59B6" />
                        </linearGradient>
                    </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-4xl font-bold font-inter leading-none text-text-primary mb-1">
                        {metrics.avgQuality}<span className="text-lg">%</span>
                    </span>
                    <span className="text-xs text-text-secondary uppercase tracking-widest">Quality</span>
                </div>
            </div>

            {/* Hypnogram Bars & Info */}
            <div className="w-full flex-1 flex flex-col justify-end gap-3 max-w-[240px]">
                <div className="flex justify-between items-end px-1">
                    <span className="text-2xl font-bold text-text-primary leading-none">
                        {formatDuration(metrics.avgDurationMin)}
                    </span>
                    <span className="text-xs text-text-secondary mb-1">promedio</span>
                </div>

                {/* Mini Hypnogram */}
                <div className="flex items-end justify-between h-[60px] gap-1.5"> {/* Taller 60px */}
                    {metrics.chartData.map((bar, i) => (
                        <div
                            key={i}
                            className="w-[12px] bg-secondary/50 rounded-t-[3px] transition-all hover:bg-secondary relative group"
                            style={{ height: `${Math.max(bar.quality * 1, 4)}%` }} // Adjusted scale
                        >
                            {/* Tooltip on hover */}
                            <div className="opacity-0 group-hover:opacity-100 absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-surface border border-border text-[10px] whitespace-nowrap rounded z-10 pointer-events-none transition-opacity font-medium">
                                {bar.day}: {bar.quality}%
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
