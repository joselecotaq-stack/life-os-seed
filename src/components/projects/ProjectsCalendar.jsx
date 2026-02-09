import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronLeft, ChevronRight, Plus, Clock, X,
    Bell, MapPin, Trash2
} from 'lucide-react'
import {
    format, startOfMonth, endOfMonth, eachDayOfInterval,
    isSameMonth, isSameDay, isToday, addMonths, subMonths,
    getDay, startOfWeek, endOfWeek, parseISO
} from 'date-fns'
import { es } from 'date-fns/locale'

export default function ProjectsCalendar({ userId }) {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [events, setEvents] = useState([])
    const [selectedDate, setSelectedDate] = useState(null)
    const [selectedEvent, setSelectedEvent] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(true)

    // Form state
    const [newEvent, setNewEvent] = useState({
        title: '',
        description: '',
        start_time: '',
        end_time: '',
        color: '#8B5CF6'
    })

    useEffect(() => {
        fetchEvents()
    }, [userId, currentDate])

    const fetchEvents = async () => {
        setLoading(true)
        const start = startOfMonth(currentDate)
        const end = endOfMonth(currentDate)

        const { data, error } = await supabase
            .from('calendar_events')
            .select('*')
            .eq('user_id', userId)
            .gte('start_time', start.toISOString())
            .lte('start_time', end.toISOString())
            .order('start_time')

        if (!error && data) {
            setEvents(data)
        }
        setLoading(false)
    }

    const calendarDays = useMemo(() => {
        const monthStart = startOfMonth(currentDate)
        const monthEnd = endOfMonth(currentDate)
        const calStart = startOfWeek(monthStart, { weekStartsOn: 0 })
        const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

        return eachDayOfInterval({ start: calStart, end: calEnd })
    }, [currentDate])

    const getEventsForDay = (day) => {
        return events.filter(event =>
            isSameDay(parseISO(event.start_time), day)
        )
    }

    const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1))
    const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1))

    const handleDayClick = (day) => {
        setSelectedDate(day)
        const dayEvents = getEventsForDay(day)
        if (dayEvents.length === 1) {
            setSelectedEvent(dayEvents[0])
        } else {
            setSelectedEvent(null)
        }
    }

    const handleCreateEvent = async (e) => {
        e.preventDefault()

        const { error } = await supabase
            .from('calendar_events')
            .insert({
                user_id: userId,
                title: newEvent.title,
                description: newEvent.description,
                start_time: newEvent.start_time,
                end_time: newEvent.end_time || null,
                color: newEvent.color
            })

        if (!error) {
            setShowForm(false)
            setNewEvent({ title: '', description: '', start_time: '', end_time: '', color: '#8B5CF6' })
            fetchEvents()
        }
    }

    const handleDeleteEvent = async (eventId) => {
        const { error } = await supabase
            .from('calendar_events')
            .delete()
            .eq('id', eventId)

        if (!error) {
            setSelectedEvent(null)
            fetchEvents()
        }
    }

    const weekDays = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full">
            {/* Main Calendar */}
            <div className="flex-1 bg-surface rounded-xl p-6 shadow-card border border-border">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-bold text-text-primary capitalize">
                            {format(currentDate, 'MMMM yyyy', { locale: es })}
                        </h2>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={handlePrevMonth}
                                className="p-2 hover:bg-surface-hover rounded-lg transition"
                            >
                                <ChevronLeft size={20} className="text-text-secondary" />
                            </button>
                            <button
                                onClick={handleNextMonth}
                                className="p-2 hover:bg-surface-hover rounded-lg transition"
                            >
                                <ChevronRight size={20} className="text-text-secondary" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-sm text-text-secondary">
                            Tareas del mes: <span className="text-primary font-bold">{events.length}</span>
                        </span>
                        <button
                            onClick={() => setShowForm(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-background rounded-lg hover:opacity-90 transition font-medium"
                        >
                            <Plus size={18} />
                            Nuevo Evento
                        </button>
                    </div>
                </div>

                {/* Week days header */}
                <div className="grid grid-cols-7 mb-2">
                    {weekDays.map(day => (
                        <div
                            key={day}
                            className="py-3 text-center text-xs font-medium text-text-secondary bg-surface-hover/50 first:rounded-l-lg last:rounded-r-lg"
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar grid */}
                <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, i) => {
                        const dayEvents = getEventsForDay(day)
                        const isCurrentMonth = isSameMonth(day, currentDate)
                        const isSelected = selectedDate && isSameDay(day, selectedDate)

                        return (
                            <motion.div
                                key={i}
                                onClick={() => handleDayClick(day)}
                                whileHover={{ scale: 1.02 }}
                                className={`
                                    min-h-[80px] p-2 rounded-lg cursor-pointer transition-all border
                                    ${isCurrentMonth ? 'bg-background' : 'bg-surface-hover/30'}
                                    ${isToday(day) ? 'border-primary' : 'border-transparent'}
                                    ${isSelected ? 'ring-2 ring-primary bg-primary/10' : ''}
                                    hover:bg-surface-hover
                                `}
                            >
                                <span className={`
                                    text-sm font-medium
                                    ${!isCurrentMonth ? 'text-text-secondary/50' : 'text-text-primary'}
                                    ${isToday(day) ? 'text-primary font-bold' : ''}
                                `}>
                                    {format(day, 'd')}
                                </span>

                                {/* Event indicators */}
                                <div className="mt-1 space-y-1">
                                    {dayEvents.slice(0, 2).map((event, idx) => (
                                        <div
                                            key={idx}
                                            className="text-xs px-1.5 py-0.5 rounded truncate text-white"
                                            style={{ backgroundColor: event.color }}
                                        >
                                            {event.title}
                                        </div>
                                    ))}
                                    {dayEvents.length > 2 && (
                                        <span className="text-xs text-text-secondary">
                                            +{dayEvents.length - 2} más
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        )
                    })}
                </div>
            </div>

            {/* Side Panel */}
            <div className="w-full lg:w-80 space-y-4">
                {/* Activity Card */}
                <div className="bg-surface rounded-xl p-5 shadow-card border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-text-primary">Actividad</h3>
                        <span className="text-2xl font-bold text-green-400">
                            {Math.round((events.filter(e => new Date(e.start_time) < new Date()).length / Math.max(events.length, 1)) * 100)}%
                        </span>
                    </div>
                    <div className="h-20 flex items-end gap-1">
                        {[40, 60, 35, 75, 50, 90, 70].map((h, i) => (
                            <div key={i} className="flex-1 bg-gradient-to-t from-primary/30 to-primary rounded-t" style={{ height: `${h}%` }} />
                        ))}
                    </div>
                </div>

                {/* Reminders */}
                <div className="bg-surface rounded-xl p-5 shadow-card border border-border">
                    <h3 className="font-semibold text-text-primary mb-4">Próximos Eventos</h3>
                    <div className="space-y-3">
                        {events
                            .filter(e => new Date(e.start_time) >= new Date())
                            .slice(0, 4)
                            .map(event => (
                                <div
                                    key={event.id}
                                    onClick={() => setSelectedEvent(event)}
                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-hover cursor-pointer transition"
                                >
                                    <div
                                        className="w-1 h-10 rounded-full"
                                        style={{ backgroundColor: event.color }}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-text-primary truncate">
                                            {event.title}
                                        </p>
                                        <p className="text-xs text-text-secondary">
                                            {format(parseISO(event.start_time), "d MMM, HH:mm", { locale: es })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        {events.filter(e => new Date(e.start_time) >= new Date()).length === 0 && (
                            <p className="text-sm text-text-secondary text-center py-4">
                                No hay eventos próximos
                            </p>
                        )}
                    </div>
                </div>

                {/* Selected Event Detail */}
                <AnimatePresence>
                    {selectedEvent && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="bg-surface rounded-xl p-5 shadow-card border-2"
                            style={{ borderColor: selectedEvent.color }}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <h3 className="font-semibold text-text-primary">
                                    {selectedEvent.title}
                                </h3>
                                <button
                                    onClick={() => setSelectedEvent(null)}
                                    className="p-1 hover:bg-surface-hover rounded"
                                >
                                    <X size={16} className="text-text-secondary" />
                                </button>
                            </div>

                            {selectedEvent.description && (
                                <p className="text-sm text-text-secondary mb-4">
                                    {selectedEvent.description}
                                </p>
                            )}

                            <div className="space-y-2 text-sm mb-4">
                                <div className="flex items-center gap-2 text-text-secondary">
                                    <Clock size={14} />
                                    {format(parseISO(selectedEvent.start_time), "d MMM, HH:mm", { locale: es })}
                                </div>
                            </div>

                            <button
                                onClick={() => handleDeleteEvent(selectedEvent.id)}
                                className="flex items-center gap-2 text-red-400 text-sm hover:text-red-300 transition"
                            >
                                <Trash2 size={14} />
                                Eliminar evento
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Create Event Modal */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowForm(false)}
                    >
                        <motion.form
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            onClick={e => e.stopPropagation()}
                            onSubmit={handleCreateEvent}
                            className="bg-surface rounded-xl p-6 w-full max-w-md shadow-xl border border-border"
                        >
                            <h3 className="text-xl font-bold text-text-primary mb-4">
                                Nuevo Evento
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-text-secondary mb-1 block">Título</label>
                                    <input
                                        type="text"
                                        value={newEvent.title}
                                        onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                        className="w-full p-3 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary outline-none"
                                        placeholder="Nombre del evento"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-text-secondary mb-1 block">Descripción</label>
                                    <textarea
                                        value={newEvent.description}
                                        onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                                        className="w-full p-3 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary outline-none resize-none"
                                        rows={2}
                                        placeholder="Opcional"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-sm text-text-secondary mb-1 block">Inicio</label>
                                        <input
                                            type="datetime-local"
                                            value={newEvent.start_time}
                                            onChange={e => setNewEvent({ ...newEvent, start_time: e.target.value })}
                                            className="w-full p-3 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm text-text-secondary mb-1 block">Fin</label>
                                        <input
                                            type="datetime-local"
                                            value={newEvent.end_time}
                                            onChange={e => setNewEvent({ ...newEvent, end_time: e.target.value })}
                                            className="w-full p-3 bg-background border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm text-text-secondary mb-1 block">Color</label>
                                    <div className="flex gap-2">
                                        {['#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899'].map(color => (
                                            <button
                                                key={color}
                                                type="button"
                                                onClick={() => setNewEvent({ ...newEvent, color })}
                                                className={`w-8 h-8 rounded-full transition ${newEvent.color === color ? 'ring-2 ring-offset-2 ring-offset-surface ring-white' : ''
                                                    }`}
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 py-3 bg-surface-hover text-text-primary rounded-lg hover:bg-border transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 bg-primary text-background rounded-lg hover:opacity-90 transition font-medium"
                                >
                                    Crear Evento
                                </button>
                            </div>
                        </motion.form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
