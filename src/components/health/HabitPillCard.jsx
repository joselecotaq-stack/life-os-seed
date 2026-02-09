import React, { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '../../lib/supabase'
import { subDays, format, isToday } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Check, Maximize2 } from 'lucide-react'

// --- Internal Sub-component: Grid View (What we previously had) ---
const HabitGridView = ({ habits, logs, recentDays }) => {
    const visibleHabits = habits.slice(0, 5)

    // Grid Metrics
    const bestStreak = useMemo(() => {
        let maxStreak = 0
        const today = new Date()
        habits.forEach(habit => {
            let currentStreak = 0
            for (let i = 0; i < 30; i++) {
                const date = subDays(today, i)
                const dateStr = format(date, 'yyyy-MM-dd')
                if (logs[habit.id]?.[dateStr]) {
                    currentStreak++
                } else if (i > 0) break
                else break
            }
            if (currentStreak > maxStreak) maxStreak = currentStreak
        })
        return maxStreak
    }, [habits, logs])

    const completionRate = useMemo(() => {
        let totalPossible = 0
        let totalDone = 0
        const today = new Date()
        for (let i = 0; i < 7; i++) {
            const date = subDays(today, i)
            const dateStr = format(date, 'yyyy-MM-dd')
            habits.forEach(habit => {
                totalPossible++
                if (logs[habit.id]?.[dateStr]) totalDone++
            })
        }
        if (totalPossible === 0) return 0
        return Math.round((totalDone / totalPossible) * 100)
    }, [habits, logs])

    return (
        <div className="flex flex-col h-full justify-between w-full relative z-10">
            <div className="flex justify-between items-end px-2 mb-2">
                <div className="flex flex-col items-start scale-110 origin-bottom-left">
                    <span className="text-4xl font-bold text-text-primary leading-none">{bestStreak}</span>
                    <span className="text-xs text-text-secondary font-medium">días racha</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-2xl font-bold text-text-primary leading-none">{completionRate}%</span>
                    <span className="text-xs text-text-secondary">completado</span>
                </div>
            </div>

            {/* Mini Grid */}
            <div className="flex flex-col gap-[4px] w-full mt-2">
                {visibleHabits.map(habit => (
                    <div key={habit.id} className="flex justify-between gap-[4px]">
                        {recentDays.map((day, i) => {
                            const dateStr = format(day, 'yyyy-MM-dd')
                            const isDone = logs[habit.id]?.[dateStr]
                            return (
                                <div
                                    key={i}
                                    title={`${format(day, 'd MMM')}: ${habit.name}`}
                                    className={`h-[10px] w-full rounded-[2px] transition-all ${isDone ? 'bg-green-500' : 'bg-surface-hover border border-border/30'}`}
                                />
                            )
                        })}
                    </div>
                ))}
            </div>
        </div>
    )
}

// --- Main Component ---
export default function HabitPillCard({ openModal }) {
    const [habits, setHabits] = useState([])
    const [logs, setLogs] = useState({})
    const [loading, setLoading] = useState(true)

    // Carousel State
    const [currentIndex, setCurrentIndex] = useState(0)
    const [viewMode, setViewMode] = useState('carousel') // 'carousel' | 'grid'

    useEffect(() => {
        fetchHabits()
    }, [])

    const fetchHabits = async () => {
        try {
            const { data: habitsData, error: habitsError } = await supabase
                .from('habit_trackers')
                .select('*')
                .eq('user_id', '33cd079b-fec6-451a-af8d-a82dd060832c')
                .eq('active', true)
                .order('created_at', { ascending: true })

            if (habitsError) throw habitsError
            setHabits(habitsData || [])

            // Fetch last 30 days for robust stats
            const thirtyDaysAgo = subDays(new Date(), 30).toISOString()
            const { data: logsData, error: logsError } = await supabase
                .from('habit_logs')
                .select('*')
                .eq('user_id', '33cd079b-fec6-451a-af8d-a82dd060832c')
                .gte('log_date', thirtyDaysAgo.split('T')[0])

            if (logsError) throw logsError

            const logsMap = {}
            logsData?.forEach(log => {
                if (!logsMap[log.habit_id]) logsMap[log.habit_id] = {}
                logsMap[log.habit_id][log.log_date] = true
            })
            setLogs(logsMap)
        } catch (err) {
            console.error('Error fetching habit preview:', err)
        } finally {
            setLoading(false)
        }
    }


    // Carousel Helpers
    const currentHabit = habits[currentIndex]

    const handlePrev = (e) => {
        e.stopPropagation()
        setCurrentIndex(prev => (prev === 0 ? habits.length - 1 : prev - 1))
    }

    const handleNext = (e) => {
        e.stopPropagation()
        setCurrentIndex(prev => (prev === habits.length - 1 ? 0 : prev + 1))
    }

    // Timeline Data (Last 5 days for compact view)
    const timelineData = useMemo(() => {
        if (!currentHabit) return []
        const today = new Date()
        // Show last 5 days
        const days = Array.from({ length: 5 }, (_, i) => subDays(today, 4 - i)) // 4 days ago to today

        return days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const isCompleted = logs[currentHabit?.id]?.[dateStr]
            return {
                date: day,
                dateStr,
                isCompleted,
                isToday: isToday(day)
            }
        })
    }, [currentHabit, logs])

    // Current Stats
    const currentStats = useMemo(() => {
        if (!currentHabit) return { streak: 0 }
        let streak = 0
        const today = new Date()
        for (let i = 0; i < 60; i++) {
            const dateStr = format(subDays(today, i), 'yyyy-MM-dd')
            if (logs[currentHabit.id]?.[dateStr]) streak++
            else if (i > 0) break // Break if missed, unless it's today and not done yet
            else break
        }
        return { streak }
    }, [currentHabit, logs])

    const recentDays = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i))

    return (
        <motion.div
            layoutId="habit-card"
            className="bg-surface border border-border rounded-2xl p-5 cursor-pointer hover:shadow-card-hover transition-all group relative overflow-hidden h-full flex flex-col justify-between"
            onClick={openModal} /* Clicking card bg opens modal */
        >
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            {/* Header */}
            <div className="flex justify-between items-start z-20 mb-2">
                <div>
                    <h3 className="text-lg font-garamond font-semibold text-text-primary">Hábitos</h3>
                    <p className="text-xs text-text-secondary">
                        {viewMode === 'carousel' ? 'Detalle Individual' : 'Vista General'}
                    </p>
                </div>
                <div className="flex gap-2">
                    {/* View Toggle */}
                    <button
                        onClick={(e) => { e.stopPropagation(); setViewMode(v => v === 'carousel' ? 'grid' : 'carousel') }}
                        className="w-8 h-8 rounded-full bg-surface-hover hover:bg-green-500/10 hover:text-green-500 flex items-center justify-center text-text-secondary transition-colors"
                        title="Cambiar vista"
                    >
                        {viewMode === 'carousel' ? '▦' : '⊡'}
                    </button>
                    {/* Maximize/Open Modal Explicit Button */}
                    <button
                        onClick={(e) => { e.stopPropagation(); openModal() }}
                        className="w-8 h-8 rounded-full bg-surface-hover hover:bg-primary/10 hover:text-primary flex items-center justify-center text-text-secondary transition-colors"
                    >
                        <Maximize2 size={16} />
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden relative z-10">
                {loading ? (
                    <div className="animate-pulse flex flex-col items-center justify-center h-full">
                        <div className="h-8 w-32 bg-surface-hover rounded mb-4"></div>
                        <div className="h-4 w-full bg-surface-hover rounded"></div>
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        {viewMode === 'carousel' && habits.length > 0 ? (
                            <motion.div
                                key="carousel"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full flex flex-col justify-between pb-2"
                            >
                                {/* Carousel Header */}
                                <div className="flex items-center justify-between bg-surface-hover/50 rounded-lg p-1 my-2">
                                    <button onClick={handlePrev} className="p-1 hover:bg-surface rounded text-text-secondary hover:text-text-primary"><ChevronLeft size={18} /></button>
                                    <span className="font-semibold text-sm truncate px-2">{currentHabit?.name}</span>
                                    <button onClick={handleNext} className="p-1 hover:bg-surface rounded text-text-secondary hover:text-text-primary"><ChevronRight size={18} /></button>
                                </div>

                                {/* Stats */}
                                <div className="flex flex-col items-center my-2">
                                    <span className="text-4xl font-bold text-text-primary">{currentStats.streak}</span>
                                    <span className="text-[10px] uppercase text-text-secondary tracking-widest">Días Racha</span>
                                </div>

                                {/* Timeline */}
                                <div className="flex justify-between items-end gap-1 mt-auto">
                                    {timelineData.map((day, i) => (
                                        <div key={i} className="flex flex-col items-center gap-1 flex-1">
                                            <div className={`
                                                w-full aspect-square rounded flex items-center justify-center text-[10px] border transition-colors
                                                ${day.isCompleted
                                                    ? 'bg-green-500 border-green-500 text-black'
                                                    : 'bg-transparent border-border/40 text-transparent'}
                                                ${day.isToday ? 'border-text-primary' : ''}
                                             `}>
                                                {day.isCompleted && <Check size={12} strokeWidth={4} />}
                                            </div>
                                            <span className={`text-[9px] ${day.isToday ? 'font-bold text-text-primary' : 'text-text-secondary'}`}>
                                                {format(day.date, 'eee', { locale: es })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="grid"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="h-full pt-2"
                            >
                                <HabitGridView habits={habits} logs={logs} recentDays={recentDays} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </div>
        </motion.div>
    )
}
