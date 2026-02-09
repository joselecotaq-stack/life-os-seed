import React, { useMemo } from 'react'
import { COLORS } from '../../../styles/theme'
import { subDays, format, parseISO } from 'date-fns'

export default function StressGaugeMini({ logs = [] }) {
    // 1. Avg Stress (Last 7 days)
    const stats = useMemo(() => {
        const sevenDaysAgo = subDays(new Date(), 7)
        const recentLogs = logs.filter(l => parseISO(l.log_date) >= sevenDaysAgo)

        if (!recentLogs.length) return { avg: 0, level: 'Sin datos', color: COLORS.textSecondary }

        const sum = recentLogs.reduce((acc, l) => acc + l.level, 0)
        const avg = Math.round((sum / recentLogs.length) * 10) / 10 // 1 decimal

        let level = 'Bajo'
        let color = COLORS.success
        if (avg > 3) { level = 'Medio'; color = COLORS.warning }
        if (avg > 7) { level = 'Alto'; color = COLORS.error }

        return { avg, level, color }
    }, [logs])


    // Semicircle Bars
    const totalBars = 10
    const filledBars = Math.round(stats.avg) // 0-10

    return (
        <div className="flex flex-col items-center justify-center h-full pb-4">

            {/* Semicircle Visualization */}
            <div className="relative w-[200px] h-[100px] flex items-end justify-center mb-4 overflow-hidden">
                {/* Semicircle SVG */}
                <svg width="200" height="110" viewBox="0 0 200 110">
                    {Array.from({ length: totalBars }).map((_, i) => {
                        const angleStep = 180 / (totalBars - 1)
                        // Adjust angle range slightly more open? 
                        // Standard semicircle.

                        const isActive = (i + 1) <= filledBars
                        const rotation = (i * 18) - 90

                        return (
                            <g key={i} transform={`translate(100, 100) rotate(${rotation})`}>
                                <rect
                                    x="-5" // Wider bars (10px -> -5 to 5)
                                    y="-90" // Taller radius placement
                                    width="10"
                                    height="40" // Taller bars
                                    rx="3"
                                    fill={isActive ? (stats.avg > 7 ? COLORS.error : stats.avg > 3 ? COLORS.warning : COLORS.success) : '#3A3A3A'}
                                    className="transition-colors duration-500 hover:opacity-80"
                                />
                            </g>
                        )
                    })}
                </svg>

                {/* Central Value */}
                <div className="absolute bottom-0 text-center mb-0">
                    <span className="text-5xl font-bold leading-none filter drop-shadow-md" style={{ color: stats.color }}>{stats.avg}</span>
                </div>
            </div>

            <div className="text-center">
                <span className="text-xs uppercase text-text-secondary tracking-widest block mb-1">Promedio Semana</span>
                <div className="flex items-center gap-2 justify-center">
                    <span className="text-xl font-bold capitalize" style={{ color: stats.color }}>
                        {stats.level} Stress
                    </span>
                </div>
            </div>
        </div>
    )
}
