import React, { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { subDays, format, parseISO, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { MOOD_COLORS, COLORS } from '../../styles/theme'

export default function MoodPillCard({ openModal }) {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchLogs()
    }, [])

    const fetchLogs = async () => {
        try {
            const sevenDaysAgo = subDays(new Date(), 7).toISOString()
            const { data, error } = await supabase
                .from('mood_logs')
                .select('*')
                .gte('log_date', sevenDaysAgo.split('T')[0]) // Fetch reasonably recent logs
                .order('log_date', { ascending: false })

            if (error) throw error
            setLogs(data || [])
        } catch (err) {
            console.error('Error fetching mood preview:', err)
        } finally {
            setLoading(false)
        }
    }

    // 1. Process Data: Last 7 days, 5 time slots
    const matrix = useMemo(() => {
        const today = new Date()
        const days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i))

        // Time slots: 0-5, 5-10, 10-15, 15-20, 20-24
        const slots = [
            { start: 0, end: 5, label: 'Madrugada' },
            { start: 5, end: 10, label: 'Mañana' },
            { start: 10, end: 15, label: 'Mediodía' },
            { start: 15, end: 20, label: 'Tarde' },
            { start: 20, end: 24, label: 'Noche' }
        ]

        return slots.map(slot => {
            return days.map(day => {
                const log = logs.find(l => {
                    const logDateTime = parseISO(`${l.log_date}T${l.log_time}`)
                    const logHour = logDateTime.getHours()
                    return isSameDay(logDateTime, day) && logHour >= slot.start && logHour < slot.end
                })

                return {
                    day: format(day, 'EEE', { locale: es }),
                    slot: slot.label,
                    color: log ? (MOOD_COLORS[log.mood] || COLORS.primary) : 'rgba(255,255,255,0.03)',
                    mood: log?.mood
                }
            })
        })
    }, [logs])

    // Predominant Mood Logic
    const predominant = useMemo(() => {
        if (!logs.length) return { mood: 'Neutro', emoji: '😐', intensity: 0 }

        const counts = {}
        let intensitySum = 0
        logs.forEach(l => {
            counts[l.mood] = (counts[l.mood] || 0) + 1
            intensitySum += l.intensity
        })

        const topMood = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
        const avgIntensity = (intensitySum / logs.length).toFixed(1)

        const emojiMap = {
            'felicidad': '😊', 'tristeza': '😢', 'enojo': '😡',
            'calma': '😌', 'ansiedad': '😰', 'productividad': '💎',
            'amor': '💗', 'aburrimiento': '😐', 'entusiasmo': '🎇'
        }

        return { mood: topMood, emoji: emojiMap[topMood] || '😐', intensity: avgIntensity }

    }, [logs])

    return (
        <motion.div
            layoutId="mood-card"
            onClick={openModal}
            className="bg-surface border border-border rounded-2xl p-5 cursor-pointer hover:shadow-card-hover transition-all group relative overflow-hidden h-full flex flex-col justify-between"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex justify-between items-start z-10">
                <div>
                    <h3 className="text-lg font-garamond font-semibold text-text-primary">Monitor de Ánimo</h3>
                    <p className="text-xs text-text-secondary">Últimos 7 días</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-surface-hover flex items-center justify-center text-text-secondary group-hover:text-primary transition-colors">
                    <span className="text-xl">😊</span>
                </div>
            </div>

            {/* Content Container - Center */}
            <div className="flex-1 flex flex-col items-center justify-center gap-2 z-10 my-2">
                {loading ? (
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="h-16 w-16 bg-surface-hover rounded-full mb-2"></div>
                        <div className="h-4 w-24 bg-surface-hover rounded"></div>
                    </div>
                ) : (
                    <>
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center"
                        >
                            <span className="text-5xl mb-2 block filter drop-shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                                {predominant.emoji}
                            </span>
                            <span className="text-xl font-bold font-inter text-text-primary capitalize block">
                                {predominant.mood}
                            </span>
                            <span className="text-xs text-text-secondary font-mono">
                                Intensidad: {predominant.intensity}/10
                            </span>
                        </motion.div>

                        {/* Heatmap Grid */}
                        <div className="flex flex-col gap-[3px] mt-4 w-full px-2 opacity-80 group-hover:opacity-100 transition-opacity">
                            {matrix.map((row, rowIdx) => (
                                <div key={rowIdx} className="flex gap-[3px] h-[8px] sm:h-[10px]">
                                    {row.map((cell, colIdx) => (
                                        <div
                                            key={colIdx}
                                            className="flex-1 rounded-[1px] sm:rounded-[2px] transition-colors"
                                            style={{ backgroundColor: cell.color }}
                                            title={`${cell.day} ${cell.slot}: ${cell.mood || 'Sin dato'}`}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className="w-full z-10">
                <button className="w-full py-2 rounded-lg bg-surface-hover text-primary text-sm font-bold opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                    Registrar
                </button>
            </div>
        </motion.div>
    )
}
