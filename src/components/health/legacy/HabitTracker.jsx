import React, { useEffect, useState } from 'react'
import HealthCard from './HealthCard'
import { Sparkles, Check, Loader2, ArrowLeft, ArrowRight, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { format, subDays, isSameDay, addDays, parseISO, isAfter } from 'date-fns'
import { es } from 'date-fns/locale'
import { COLORS } from '../../styles/theme'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'
import { ConfirmDeleteModal } from '../ui/LogItem'
import HabitCarousel from './mini-visuals/HabitCarousel'

const userId = '33cd079b-fec6-451a-af8d-a82dd060832c'

const DAYS_TO_SHOW = 14

export default function HabitTracker() {
    const [habits, setHabits] = useState([])
    const [logs, setLogs] = useState({})
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState({}) // { [habitId_date]: boolean }

    // For Today's Toggle
    const [todayLogs, setTodayLogs] = useState({})

    useEffect(() => {
        fetchHabits()
    }, [])

    const fetchHabits = async () => {
        try {
            console.log('Fetching Habits...')
            // 1. Fetch Habits
            const { data: habitsData, error: habitsError } = await supabase
                .from('habit_trackers')
                .select('*')
                .eq('user_id', userId)
                .eq('active', true)
                .order('created_at', { ascending: true })

            if (habitsError) {
                console.error('Error fetching habits table:', habitsError)
                throw habitsError
            }
            console.log('Habits fetched:', habitsData?.length || 0)
            setHabits(habitsData || [])

            // 2. Fetch Logs (Last 14 days)
            const today = new Date()
            const startDate = subDays(today, DAYS_TO_SHOW)
            const startDateStr = format(startDate, 'yyyy-MM-dd')

            console.log('Fetching Habit Logs since:', startDateStr)
            const { data: logsData, error: logsError } = await supabase
                .from('habit_logs')
                .select('*')
                .eq('user_id', userId)
                .gte('log_date', startDateStr)

            if (logsError) {
                console.error('Error fetching habit logs:', logsError)
                throw logsError
            }
            console.log('Habit Logs fetched:', logsData?.length || 0)

            // Map logs: { [habitId]: { [date]: true, [date]: true } }
            const logsMap = {}
            const tLogs = {} // For simple today toggle

            const todayStr = format(today, 'yyyy-MM-dd')

            logsData?.forEach(log => {
                if (!logsMap[log.habit_id]) logsMap[log.habit_id] = {}
                logsMap[log.habit_id][log.log_date] = log.completed

                if (log.log_date === todayStr) {
                    tLogs[log.habit_id] = log.completed
                }
            })

            setLogs(logsMap)
            setTodayLogs(tLogs)

        } catch (err) {
            console.error('CRITICAL: Error fetching habits:', err)
        } finally {
            setLoading(false)
        }
    }

    // Toggle for specific date (Grid interaction)
    const handleHistoryToggle = async (habitId, dateObj) => {
        const dateStr = format(dateObj, 'yyyy-MM-dd')
        const today = new Date()

        // Disable future dates
        if (isAfter(dateObj, today) && !isSameDay(dateObj, today)) {
            return
        }

        const isCompleted = logs[habitId]?.[dateStr]
        const newState = !isCompleted
        const uniqueKey = `${habitId}_${dateStr}`

        // Optimistic
        setSaving(prev => ({ ...prev, [uniqueKey]: true }))
        setLogs(prev => ({
            ...prev,
            [habitId]: {
                ...prev[habitId],
                [dateStr]: newState
            }
        }))
        // Also update todayLogs if it's today
        if (isSameDay(dateObj, today)) {
            setTodayLogs(prev => ({ ...prev, [habitId]: newState }))
        }

        try {
            if (newState) {
                // Insert
                await supabase.from('habit_logs').upsert({
                    user_id: userId,
                    habit_id: habitId,
                    log_date: dateStr,
                    completed: true
                }, { onConflict: 'habit_id, log_date' })
            } else {
                // Delete
                await supabase.from('habit_logs')
                    .delete()
                    .eq('habit_id', habitId)
                    .eq('log_date', dateStr)
            }
            // Success silent (optimistic is enough usually)
        } catch (err) {
            console.error(err)
            // Revert
            setLogs(prev => ({
                ...prev,
                [habitId]: {
                    ...prev[habitId],
                    [dateStr]: isCompleted
                }
            }))
            if (isSameDay(dateObj, today)) {
                setTodayLogs(prev => ({ ...prev, [habitId]: isCompleted }))
            }
        } finally {
            setSaving(prev => ({ ...prev, [uniqueKey]: false }))
        }
    }


    // Generate Last 14 Days array
    const dates = []
    const today = new Date()
    for (let i = DAYS_TO_SHOW - 1; i >= 0; i--) {
        dates.push(subDays(today, i))
    }

    const completedTodayCount = Object.values(todayLogs).filter(Boolean).length
    const totalHabits = habits.length

    const compactContent = (
        <div className="h-full w-full">
            <HabitGridMini habits={habits} logs={logs} />
        </div>
    )

    const expandedContent = (
        <div className="space-y-8">
            {/* Today Checklist */}
            <div className="space-y-4">
                <h3 className="text-text-primary font-garamond text-xl">Hábitos de Hoy</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {habits.map(habit => {
                        const isDone = todayLogs[habit.id]
                        const isSaving = saving[`${habit.id}_${format(today, 'yyyy-MM-dd')}`]

                        return (
                            <button
                                key={habit.id}
                                onClick={() => handleHistoryToggle(habit.id, today)}
                                disabled={isSaving}
                                className={clsx(
                                    "flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.98]",
                                    isDone
                                        ? "bg-primary/10 border-primary shadow-[0_0_15px_-3px_rgba(255,215,0,0.3)]"
                                        : "bg-surface border-border hover:border-text-secondary"
                                )}
                            >
                                <span className={clsx("font-medium font-inter", isDone ? "text-primary" : "text-text-primary")}>{habit.name}</span>
                                <div className={clsx(
                                    "w-6 h-6 rounded-full border flex items-center justify-center transition-colors",
                                    isDone ? "bg-primary border-primary" : "border-text-secondary/50"
                                )}>
                                    {isSaving ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin text-background" />
                                    ) : (
                                        isDone && <Check className="w-3.5 h-3.5 text-background font-bold" />
                                    )}
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* History Grid */}
            <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm overflow-x-auto">
                <h3 className="text-text-primary font-garamond text-xl mb-4">Racha (Últimos 14 días)</h3>
                <div className="min-w-[600px]">
                    <div className="grid grid-cols-[150px_repeat(14,1fr)] gap-2 mb-2">
                        <div className="text-xs text-text-secondary font-bold uppercase tracking-wider self-end pb-1">Hábito</div>
                        {dates.map((date, i) => (
                            <div key={i} className="flex flex-col items-center">
                                <span className="text-[10px] text-text-secondary uppercase">{format(date, 'EEE', { locale: es })}</span>
                                <span className="text-xs font-bold text-text-primary">{format(date, 'd')}</span>
                            </div>
                        ))}
                    </div>

                    {habits.map(habit => (
                        <div key={habit.id} className="grid grid-cols-[150px_repeat(14,1fr)] gap-2 items-center border-t border-border/50 py-3 hover:bg-surface-hover/50 transition-colors">
                            <div className="text-sm font-medium text-text-primary truncate pr-2">{habit.name}</div>
                            {dates.map((date, i) => {
                                const dateStr = format(date, 'yyyy-MM-dd')
                                const isDone = logs[habit.id]?.[dateStr]
                                const isSavingCell = saving[`${habit.id}_${dateStr}`]
                                const isFuture = isAfter(date, today) && !isSameDay(date, today)

                                return (
                                    <button
                                        key={i}
                                        onClick={() => handleHistoryToggle(habit.id, date)}
                                        disabled={isFuture || isSavingCell}
                                        className={clsx(
                                            "w-full aspect-square rounded-md flex items-center justify-center transition-all",
                                            isFuture ? "opacity-20 cursor-not-allowed" : "cursor-pointer hover:bg-surface-hover hover:scale-110",
                                            isDone ? "bg-primary text-background shadow-sm" : "bg-background border border-border/50"
                                        )}
                                    >
                                        {isSavingCell ? <Loader2 className="w-3 h-3 animate-spin" /> : (isDone && <Check size={12} strokeWidth={4} />)}
                                    </button>
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )

    return (
        <HealthCard
            title="Hábitos"
            icon={Sparkles}
            color={COLORS.primary}
            compactContent={compactContent}
            hideFooter={true} // Custom save logic
        >
            {expandedContent}
        </HealthCard>
    )
}
