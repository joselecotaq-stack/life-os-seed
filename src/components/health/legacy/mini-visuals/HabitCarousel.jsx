import React, { useState, useMemo } from 'react'
import { subDays, format, isSameDay, isToday } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { COLORS } from '../../../styles/theme'
import HabitGridMini from './HabitGridMini' // Reuse grid for "All" view

export default function HabitCarousel({ habits = [], logs = {} }) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [viewMode, setViewMode] = useState('individual') // 'individual' | 'all'

    const currentHabit = habits[currentIndex]

    // Safety check - Fix loop and undefined access
    React.useEffect(() => {
        if (!currentHabit && habits.length > 0) {
            setCurrentIndex(0)
        }
    }, [currentHabit, habits])

    if (habits.length === 0) return <div className="text-text-secondary text-sm">No hay hábitos configurados</div>
    if (!currentHabit) return <div className="p-4 text-xs text-text-secondary">Cargando...</div>

    const handlePrev = (e) => {
        e.stopPropagation()
        setCurrentIndex(prev => (prev === 0 ? habits.length - 1 : prev - 1))
    }

    const handleNext = (e) => {
        e.stopPropagation()
        setCurrentIndex(prev => (prev === habits.length - 1 ? 0 : prev + 1))
    }

    // Individual View Logic: Last 14 days vertical timeline
    const timelineData = useMemo(() => {
        if (!currentHabit) return []
        const today = new Date()
        const days = Array.from({ length: 14 }, (_, i) => subDays(today, i)) // 0 to 13

        return days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const isCompleted = logs[currentHabit.id]?.[dateStr]
            return {
                date: day,
                dateStr,
                isCompleted,
                isToday: isToday(day)
            }
        })
    }, [currentHabit, logs])

    // Current Habit Stats
    const currentStats = useMemo(() => {
        if (!currentHabit) return { streak: 0, rate: 0 }

        // Streak logic same as before but for single habit
        let streak = 0
        const today = new Date()
        for (let i = 0; i < 365; i++) {
            const dateStr = format(subDays(today, i), 'yyyy-MM-dd')
            if (logs[currentHabit.id]?.[dateStr]) {
                streak++
            } else if (i > 0) {
                break
            }
        }

        // Rate last 7 days
        let done = 0
        for (let i = 0; i < 7; i++) {
            if (logs[currentHabit.id]?.[format(subDays(today, i), 'yyyy-MM-dd')]) done++
        }

        return { streak, rate: Math.round((done / 7) * 100) }
    }, [currentHabit, logs])


    if (viewMode === 'all') {
        return (
            <div className="h-full flex flex-col">
                <div className="flex-1">
                    <HabitGridMini habits={habits} logs={logs} />
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); setViewMode('individual'); }}
                    className="mt-4 w-full py-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary border border-border rounded-lg transition-colors"
                >
                    ← Volver a individual
                </button>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full w-full">
            {/* Carousel Controls */}
            <div className="flex items-center justify-between mb-4 bg-surface-hover/50 p-1 rounded-xl">
                <button
                    onClick={handlePrev}
                    className="p-2 hover:bg-surface rounded-lg text-text-secondary hover:text-text-primary transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>

                <h3 className="font-garamond font-bold text-lg text-center truncate px-2 text-text-primary">
                    {currentHabit.name}
                </h3>

                <button
                    onClick={handleNext}
                    className="p-2 hover:bg-surface rounded-lg text-text-secondary hover:text-text-primary transition-colors"
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Icon & Streak */}
            <div className="flex items-center justify-between mb-6 px-2">
                <div className="text-4xl filter drop-shadow-md">
                    {currentHabit.icon || '📝'}
                </div>
                <div className="text-right">
                    <div className="flex items-center gap-1 justify-end text-text-primary">
                        <span className="text-3xl font-bold leading-none">{currentStats.streak}</span>
                        <span className="text-sm font-medium">días</span>
                    </div>
                    <span className="text-[10px] uppercase text-text-secondary tracking-wider">Racha actual</span>
                </div>
            </div>

            {/* Vertical Timeline */}
            <div className="flex-1 overflow-y-auto pr-1 -mr-1 scrollbar-thin scrollbar-thumb-surface-hover">
                <div className="flex flex-col gap-2">
                    {timelineData.map((dayItem) => (
                        <div key={dayItem.dateStr} className="flex items-center justify-between group">
                            <span className={`text-sm font-inter ${dayItem.isToday ? 'text-primary font-bold' : 'text-text-secondary'}`}>
                                {format(dayItem.date, 'd MMM', { locale: es })} {dayItem.isToday && 'HOY'}
                            </span>

                            <div
                                className={`
                                    w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-300
                                    ${dayItem.isCompleted
                                        ? 'bg-primary border-primary text-background'
                                        : 'border-border/50 group-hover:border-primary/50'
                                    }
                                `}
                            >
                                {dayItem.isCompleted && <Check size={14} strokeWidth={4} />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Toggle View */}
            <button
                onClick={(e) => { e.stopPropagation(); setViewMode('all'); }}
                className="mt-4 w-full py-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary border border-border rounded-lg transition-colors hover:bg-surface-hover"
            >
                Ver todos
            </button>
        </div>
    )
}
