import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../lib/supabase'
import { motion } from 'framer-motion'
import {
    ChevronLeft, ChevronRight, Plus, Clock, Calendar,
    ArrowRight
} from 'lucide-react'
import {
    format, startOfWeek, endOfWeek, eachDayOfInterval, eachHourOfInterval,
    isSameDay, isToday, addDays, subDays, setHours, startOfDay, endOfDay,
    parseISO, differenceInMinutes
} from 'date-fns'
import { es } from 'date-fns/locale'

export default function ProjectsAgenda({ userId }) {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [events, setEvents] = useState([])
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [view, setView] = useState('day') // 'day' | 'week'

    useEffect(() => {
        fetchData()
    }, [userId, currentDate])

    const fetchData = async () => {
        setLoading(true)
        const start = startOfDay(currentDate)
        const end = view === 'week'
            ? endOfWeek(currentDate, { weekStartsOn: 1 })
            : endOfDay(currentDate)

        // Fetch calendar events
        const { data: eventsData } = await supabase
            .from('calendar_events')
            .select('*')
            .eq('user_id', userId)
            .gte('start_time', start.toISOString())
            .lte('start_time', end.toISOString())
            .order('start_time')

        // Fetch tasks with due dates
        const { data: tasksData } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .not('due_at', 'is', null)
            .gte('due_at', start.toISOString())
            .lte('due_at', end.toISOString())

        setEvents(eventsData || [])
        setTasks(tasksData || [])
        setLoading(false)
    }

    const hours = useMemo(() => {
        const start = setHours(startOfDay(currentDate), 8)
        const end = setHours(startOfDay(currentDate), 22)
        return eachHourOfInterval({ start, end })
    }, [currentDate])

    const weekDays = useMemo(() => {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 })
        return eachDayOfInterval({ start, end: addDays(start, 6) })
    }, [currentDate])

    const getEventsForHour = (hour, day = currentDate) => {
        return events.filter(event => {
            const eventStart = parseISO(event.start_time)
            return isSameDay(eventStart, day) && eventStart.getHours() === hour.getHours()
        })
    }

    const getEventHeight = (event) => {
        if (!event.end_time) return 60
        const minutes = differenceInMinutes(parseISO(event.end_time), parseISO(event.start_time))
        return Math.max((minutes / 60) * 60, 30)
    }

    const handlePrev = () => setCurrentDate(view === 'week' ? subDays(currentDate, 7) : subDays(currentDate, 1))
    const handleNext = () => setCurrentDate(view === 'week' ? addDays(currentDate, 7) : addDays(currentDate, 1))

    const TimeBlock = ({ event }) => (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute left-14 right-2 rounded-lg px-3 py-2 cursor-pointer hover:brightness-110 transition shadow-sm"
            style={{
                backgroundColor: event.color || '#8B5CF6',
                height: getEventHeight(event),
                top: (parseISO(event.start_time).getMinutes() / 60) * 60
            }}
        >
            <p className="text-white text-sm font-medium truncate">{event.title}</p>
            <p className="text-white/70 text-xs">
                {format(parseISO(event.start_time), 'HH:mm')}
                {event.end_time && ` - ${format(parseISO(event.end_time), 'HH:mm')}`}
            </p>
        </motion.div>
    )

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full">
            {/* Main Agenda */}
            <div className="flex-1 bg-surface rounded-xl shadow-card border border-border overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handlePrev}
                            className="p-2 hover:bg-surface-hover rounded-lg transition"
                        >
                            <ChevronLeft size={20} className="text-text-secondary" />
                        </button>
                        <h2 className="text-xl font-bold text-text-primary">
                            {view === 'week'
                                ? `${format(weekDays[0], 'd MMM', { locale: es })} - ${format(weekDays[6], 'd MMM', { locale: es })}`
                                : format(currentDate, "EEEE, d MMMM", { locale: es })
                            }
                        </h2>
                        <button
                            onClick={handleNext}
                            className="p-2 hover:bg-surface-hover rounded-lg transition"
                        >
                            <ChevronRight size={20} className="text-text-secondary" />
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setView('day')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${view === 'day' ? 'bg-primary text-background' : 'bg-surface-hover text-text-secondary'
                                }`}
                        >
                            Día
                        </button>
                        <button
                            onClick={() => setView('week')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${view === 'week' ? 'bg-primary text-background' : 'bg-surface-hover text-text-secondary'
                                }`}
                        >
                            Semana
                        </button>
                    </div>
                </div>

                {/* Timeline */}
                <div className="overflow-y-auto max-h-[600px]">
                    {view === 'day' ? (
                        // Day View
                        <div className="relative">
                            {hours.map((hour, i) => (
                                <div
                                    key={i}
                                    className="flex border-b border-border/50 relative"
                                    style={{ height: 60 }}
                                >
                                    <div className="w-14 py-2 px-2 text-xs text-text-secondary font-mono shrink-0">
                                        {format(hour, 'HH:mm')}
                                    </div>
                                    <div className="flex-1 relative bg-background/50">
                                        {getEventsForHour(hour).map((event, idx) => (
                                            <TimeBlock key={idx} event={event} />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        // Week View
                        <div className="grid grid-cols-8">
                            {/* Time column */}
                            <div className="border-r border-border">
                                <div className="h-10 border-b border-border"></div>
                                {hours.map((hour, i) => (
                                    <div
                                        key={i}
                                        className="h-14 px-2 py-1 text-xs text-text-secondary font-mono border-b border-border/30"
                                    >
                                        {format(hour, 'HH:mm')}
                                    </div>
                                ))}
                            </div>

                            {/* Days columns */}
                            {weekDays.map((day, dayIdx) => (
                                <div key={dayIdx} className="border-r border-border/50 last:border-0">
                                    {/* Day header */}
                                    <div className={`h-10 flex flex-col items-center justify-center border-b border-border ${isToday(day) ? 'bg-primary/10' : ''
                                        }`}>
                                        <span className="text-xs text-text-secondary uppercase">
                                            {format(day, 'EEE', { locale: es })}
                                        </span>
                                        <span className={`text-sm font-bold ${isToday(day) ? 'text-primary' : 'text-text-primary'
                                            }`}>
                                            {format(day, 'd')}
                                        </span>
                                    </div>

                                    {/* Hour slots */}
                                    {hours.map((hour, hourIdx) => {
                                        const hourEvents = getEventsForHour(hour, day)
                                        return (
                                            <div
                                                key={hourIdx}
                                                className="h-14 border-b border-border/30 relative bg-background/30 hover:bg-surface-hover/30 transition"
                                            >
                                                {hourEvents.map((event, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="absolute inset-x-0.5 top-0.5 rounded px-1 py-0.5 text-xs text-white truncate"
                                                        style={{
                                                            backgroundColor: event.color,
                                                            height: Math.min(getEventHeight(event), 50)
                                                        }}
                                                    >
                                                        {event.title}
                                                    </div>
                                                ))}
                                            </div>
                                        )
                                    })}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Side Panel - Today's Tasks */}
            <div className="w-full lg:w-72 space-y-4">
                {/* Digital Clock */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border text-center">
                    <p className="text-4xl font-mono font-bold text-text-primary">
                        {format(new Date(), 'HH:mm')}
                    </p>
                    <p className="text-sm text-text-secondary capitalize mt-1">
                        {format(new Date(), "EEEE, d MMMM", { locale: es })}
                    </p>
                </div>

                {/* Today's overview */}
                <div className="bg-surface rounded-xl p-5 shadow-card border border-border">
                    <h3 className="font-semibold text-text-primary mb-3 flex items-center gap-2">
                        <Calendar size={18} className="text-primary" />
                        Hoy
                    </h3>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center p-2 bg-background rounded-lg">
                            <span className="text-sm text-text-secondary">Eventos</span>
                            <span className="font-bold text-primary">
                                {events.filter(e => isSameDay(parseISO(e.start_time), new Date())).length}
                            </span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-background rounded-lg">
                            <span className="text-sm text-text-secondary">Tareas pendientes</span>
                            <span className="font-bold text-yellow-400">
                                {tasks.filter(t => t.status !== 'done').length}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Quick Tasks */}
                <div className="bg-surface rounded-xl p-5 shadow-card border border-border">
                    <h3 className="font-semibold text-text-primary mb-3">Tareas del Día</h3>

                    {tasks.length === 0 ? (
                        <p className="text-sm text-text-secondary text-center py-4">
                            No hay tareas programadas
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {tasks.slice(0, 5).map(task => (
                                <div
                                    key={task.id}
                                    className="flex items-center gap-2 p-2 bg-background rounded-lg"
                                >
                                    <div className={`w-2 h-2 rounded-full ${task.status === 'done' ? 'bg-green-400' :
                                            task.status === 'in_progress' ? 'bg-blue-400' :
                                                'bg-yellow-400'
                                        }`} />
                                    <span className={`text-sm flex-1 truncate ${task.status === 'done' ? 'text-text-secondary line-through' : 'text-text-primary'
                                        }`}>
                                        {task.title}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
