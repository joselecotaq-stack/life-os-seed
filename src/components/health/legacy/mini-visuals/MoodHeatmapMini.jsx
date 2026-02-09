import React, { useMemo } from 'react'
import { MOOD_COLORS, COLORS } from '../../../styles/theme'
import { subDays, format, parseISO, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'

export default function MoodHeatmapMini({ logs = [] }) {
    // 1. Process Data: Last 7 days, 5 time slots
    const matrix = useMemo(() => {
        const today = new Date()
        // Generate last 7 days (including today)
        const days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i))

        // Time slots: 0-5, 5-10, 10-15, 15-20, 20-24
        const slots = [
            { start: 0, end: 5, label: 'Madrugada' },
            { start: 5, end: 10, label: 'Mañana' },
            { start: 10, end: 15, label: 'Mediodía' },
            { start: 15, end: 20, label: 'Tarde' },
            { start: 20, end: 24, label: 'Noche' }
        ]

        // Grid: 7 columns (days) x 5 rows (slots)
        return slots.map(slot => {
            return days.map(day => {
                // Find log in this day & slot
                const log = logs.find(l => {
                    // Combine date/time for robust checking
                    const logDateTime = parseISO(`${l.log_date}T${l.log_time}`)
                    const logHour = logDateTime.getHours()
                    return isSameDay(logDateTime, day) && logHour >= slot.start && logHour < slot.end
                })

                return {
                    day: format(day, 'EEE', { locale: es }),
                    slot: slot.label,
                    color: log ? (MOOD_COLORS[log.mood] || COLORS.primary) : '#3A3A3A',
                    mood: log?.mood
                }
            })
        })
    }, [logs])

    // Predominant Mood Logic
    const predominant = useMemo(() => {
        if (!logs.length) return { mood: 'Neutro', emoji: '😐' }

        // Filter last 7 days only
        const sevenDaysAgo = subDays(new Date(), 7)
        const recentLogs = logs.filter(l => parseISO(l.log_date) >= sevenDaysAgo)

        if (!recentLogs.length) return { mood: 'Sin datos', emoji: '-' }

        const counts = {}
        recentLogs.forEach(l => counts[l.mood] = (counts[l.mood] || 0) + 1)

        const topMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]

        const emojiMap = {
            'felicidad': '😊', 'tristeza': '😢', 'enojo': '😡',
            'calma': '😌', 'ansiedad': '😰', 'productividad': '💎',
            'amor': '💗', 'aburrimiento': '😐', 'entusiasmo': '🎇'
        }

        return { mood: topMood, emoji: emojiMap[topMood] || '😐' }

    }, [logs])

    return (
        <div className="flex flex-col h-full w-full gap-4">
            {/* Predominant Mood Header */}
            <div className="flex flex-col items-center justify-center py-2">
                <span className="text-xs uppercase text-text-secondary tracking-widest mb-2">Predominante</span>
                <span className="text-6xl mb-2 filter drop-shadow-lg">{predominant.emoji}</span>
                <span className="text-2xl font-garamond font-bold text-text-primary capitalize">{predominant.mood}</span>
            </div>

            {/* Visual: Vertical Heatmap Grid */}
            <div className="flex-1 flex flex-col justify-center gap-[4px] mt-2">
                {/* 5 Time Slots (Rows) x 7 Days (Cols) - Keep logical mapping but ensure cells are big */}
                {matrix.map((row, rowIdx) => (
                    <div key={rowIdx} className="flex gap-[4px] h-[18px]"> {/* Taller cells 18px */}
                        {row.map((cell, colIdx) => (
                            <div
                                key={colIdx}
                                className="flex-1 rounded-[3px] transition-all hover:scale-125 hover:z-10 shadow-sm border border-black/5"
                                style={{ backgroundColor: cell.color }}
                                title={cell.mood ? `${cell.day} - ${cell.slot}: ${cell.mood}` : `${cell.day} - ${cell.slot}: Sin registro`}
                            />
                        ))}
                    </div>
                ))}
            </div>

            <div className="flex justify-between items-end border-t border-border/30 pt-3">
                <span className="text-xs text-text-secondary">Esta semana</span>
                <span className="text-xs font-bold text-text-primary text-right">{logs.length} registros</span>
            </div>
        </div>
    )
}
