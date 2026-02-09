import React, { useMemo } from 'react'
import { COLORS } from '../../../styles/theme'
import { subDays, format, isAfter, isSameDay } from 'date-fns'

export default function HabitGridMini({ habits = [], logs = {} }) {
    const today = new Date()

    // 1. Calculate Streak (Highest active streak among habits)
    const bestStreak = useMemo(() => {
        let maxStreak = 0

        habits.forEach(habit => {
            let currentStreak = 0
            for (let i = 0; i < 365; i++) {
                const date = subDays(today, i)
                const dateStr = format(date, 'yyyy-MM-dd')
                if (logs[habit.id]?.[dateStr]) {
                    currentStreak++
                } else if (i === 0) {
                    // Check if today is missed? If logs check previous day.
                    // If today is NOT logged yet, streak remains from yesterday?
                    // Simplified: break if not logged.
                    // Exception: If today not logged, check yesterday. 
                    // But if yesterday not logged -> 0.
                    // Let's stick to simple "Active Streak" logic
                    if (i > 0) break
                } else {
                    break
                }
            }
            if (currentStreak > maxStreak) maxStreak = currentStreak
        })
        return maxStreak
    }, [habits, logs])

    // 2. Completion Rate (Last 7 days)
    const completionRate = useMemo(() => {
        let totalPossible = 0
        let totalDone = 0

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

    // 3. Grid Data (Last 7 days)
    const days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i))

    // Limit to top 5 habits for compact view
    const visibleHabits = habits.slice(0, 5)

    return (
        <div className="flex flex-col h-full justify-between py-2">
            <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">🔥</span>
                        <span className="text-4xl font-bold text-text-primary leading-none">{bestStreak}</span>
                        <span className="text-sm text-text-secondary self-end mb-1 font-medium">días</span>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-3xl font-bold text-text-primary leading-none">{completionRate}%</span>
                    <span className="text-xs text-text-secondary font-medium">completado</span>
                </div>
            </div>

            {/* Grid */}
            <div className="flex flex-col gap-[4px] w-full"> {/* Gap 4px */}
                {visibleHabits.map(habit => (
                    <div key={habit.id} className="flex justify-between gap-[4px]">
                        {days.map((day, i) => {
                            const dateStr = format(day, 'yyyy-MM-dd')
                            const isDone = logs[habit.id]?.[dateStr]

                            return (
                                <div
                                    key={i}
                                    title={`${format(day, 'd MMM')}: ${habit.name}`}
                                    className={`h-[14px] w-full rounded-[3px] transition-all hover:scale-125 hover:z-10 shadow-sm ${isDone ? 'bg-primary' : 'bg-surface-hover border border-border/30'}`}
                                />
                            )
                        })}
                    </div>
                ))}
            </div>

            <div className="text-xs text-text-secondary mt-3 flex justify-between uppercase tracking-wider font-medium">
                <span>{format(subDays(today, 6), 'd MMM')}</span>
                <span>Hoy</span>
            </div>
        </div>
    )
}
