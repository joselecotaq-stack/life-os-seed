import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../lib/supabase'
import { motion } from 'framer-motion'
import {
    ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Calendar
} from 'lucide-react'
import {
    format, addDays, subDays, eachDayOfInterval, isToday, isSameDay,
    differenceInDays, parseISO, startOfDay
} from 'date-fns'
import { es } from 'date-fns/locale'

export default function ProjectsGantt({ userId }) {
    const [startDate, setStartDate] = useState(subDays(new Date(), 3))
    const [projects, setProjects] = useState([])
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [daysToShow, setDaysToShow] = useState(14)

    useEffect(() => {
        fetchData()
    }, [userId])

    const fetchData = async () => {
        setLoading(true)

        // Fetch projects
        const { data: projectsData } = await supabase
            .from('projects')
            .select('*')
            .eq('user_id', userId)
            .order('created_at')

        // Fetch tasks with dates
        const { data: tasksData } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .not('due_at', 'is', null)
            .order('due_at')

        setProjects(projectsData || [])
        setTasks(tasksData || [])
        setLoading(false)
    }

    const days = useMemo(() => {
        return eachDayOfInterval({
            start: startDate,
            end: addDays(startDate, daysToShow - 1)
        })
    }, [startDate, daysToShow])

    const handlePrev = () => setStartDate(subDays(startDate, 7))
    const handleNext = () => setStartDate(addDays(startDate, 7))
    const handleZoomIn = () => setDaysToShow(Math.max(7, daysToShow - 7))
    const handleZoomOut = () => setDaysToShow(Math.min(30, daysToShow + 7))

    // Calculate bar position for a task
    const getBarStyle = (task) => {
        const taskStart = parseISO(task.created_at)
        const taskEnd = task.due_at ? parseISO(task.due_at) : addDays(taskStart, 3)

        const dayWidth = 100 / daysToShow
        const startOffset = Math.max(0, differenceInDays(taskStart, startDate))
        const duration = Math.max(1, differenceInDays(taskEnd, taskStart) + 1)

        // Clamp to visible range
        const visibleStart = Math.max(0, startOffset)
        const visibleEnd = Math.min(daysToShow, startOffset + duration)
        const visibleDuration = visibleEnd - visibleStart

        if (visibleDuration <= 0) return null

        return {
            left: `${visibleStart * dayWidth}%`,
            width: `${visibleDuration * dayWidth}%`
        }
    }

    const getProgress = (task) => {
        if (task.status === 'done') return 100
        if (task.status === 'in_progress') return 50
        return 0
    }

    const getBarColor = (task, projectColor) => {
        if (task.status === 'done') return '#10B981'
        if (task.status === 'in_progress') return '#3B82F6'
        return projectColor || '#6B7280'
    }

    // Group tasks by project
    const tasksByProject = useMemo(() => {
        const grouped = {}

        // Add "Sin proyecto" group
        grouped['none'] = {
            project: { id: 'none', name: 'Sin Proyecto', color: '#6B7280' },
            tasks: tasks.filter(t => !t.project_id)
        }

        // Group by project
        projects.forEach(project => {
            grouped[project.id] = {
                project,
                tasks: tasks.filter(t => t.project_id === project.id)
            }
        })

        return Object.values(grouped).filter(g => g.tasks.length > 0)
    }, [projects, tasks])

    if (loading) {
        return (
            <div className="bg-surface rounded-xl p-6 animate-pulse">
                <div className="h-8 w-48 bg-surface-hover rounded mb-4"></div>
                <div className="h-64 bg-surface-hover rounded"></div>
            </div>
        )
    }

    return (
        <div className="bg-surface rounded-xl shadow-card border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold text-text-primary">
                        Diagrama de Gantt
                    </h2>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={handlePrev}
                            className="p-2 hover:bg-surface-hover rounded-lg transition"
                        >
                            <ChevronLeft size={18} className="text-text-secondary" />
                        </button>
                        <button
                            onClick={handleNext}
                            className="p-2 hover:bg-surface-hover rounded-lg transition"
                        >
                            <ChevronRight size={18} className="text-text-secondary" />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleZoomIn}
                        className="p-2 hover:bg-surface-hover rounded-lg transition"
                        title="Zoom in"
                    >
                        <ZoomIn size={18} className="text-text-secondary" />
                    </button>
                    <button
                        onClick={handleZoomOut}
                        className="p-2 hover:bg-surface-hover rounded-lg transition"
                        title="Zoom out"
                    >
                        <ZoomOut size={18} className="text-text-secondary" />
                    </button>
                    <span className="text-sm text-text-secondary ml-2">
                        {daysToShow} días
                    </span>
                </div>
            </div>

            {/* Timeline Header */}
            <div className="flex border-b border-border">
                {/* Project column header */}
                <div className="w-48 shrink-0 p-3 bg-surface-hover/50 border-r border-border">
                    <span className="text-sm font-medium text-text-secondary">Proyecto / Tarea</span>
                </div>

                {/* Days header */}
                <div className="flex-1 flex">
                    {days.map((day, i) => (
                        <div
                            key={i}
                            className={`flex-1 p-2 text-center border-r border-border/30 last:border-0 ${isToday(day) ? 'bg-primary/10' : ''
                                }`}
                        >
                            <p className="text-xs text-text-secondary uppercase">
                                {format(day, 'EEE', { locale: es })}
                            </p>
                            <p className={`text-sm font-bold ${isToday(day) ? 'text-primary' : 'text-text-primary'
                                }`}>
                                {format(day, 'd')}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Gantt Body */}
            <div className="max-h-[500px] overflow-y-auto">
                {tasksByProject.length === 0 ? (
                    <div className="p-8 text-center text-text-secondary">
                        <Calendar size={48} className="mx-auto mb-4 opacity-50" />
                        <p>No hay tareas con fechas asignadas</p>
                        <p className="text-sm mt-1">Agrega fechas a tus tareas para verlas aquí</p>
                    </div>
                ) : (
                    tasksByProject.map(({ project, tasks: projectTasks }) => (
                        <div key={project.id}>
                            {/* Project Row */}
                            <div className="flex border-b border-border/50 bg-surface-hover/30">
                                <div className="w-48 shrink-0 p-3 border-r border-border flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded"
                                        style={{ backgroundColor: project.color || '#6B7280' }}
                                    />
                                    <span className="text-sm font-semibold text-text-primary truncate">
                                        {project.name}
                                    </span>
                                </div>
                                <div className="flex-1 relative h-10">
                                    {/* Today line */}
                                    {days.some(d => isToday(d)) && (
                                        <div
                                            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                                            style={{
                                                left: `${(differenceInDays(new Date(), startDate) / daysToShow) * 100}%`
                                            }}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Task Rows */}
                            {projectTasks.map(task => {
                                const barStyle = getBarStyle(task)
                                if (!barStyle) return null

                                return (
                                    <div key={task.id} className="flex border-b border-border/30 hover:bg-surface-hover/20 transition">
                                        <div className="w-48 shrink-0 p-3 border-r border-border pl-6">
                                            <p className="text-sm text-text-primary truncate">{task.title}</p>
                                            <p className="text-xs text-text-secondary">
                                                {getProgress(task)}% completado
                                            </p>
                                        </div>
                                        <div className="flex-1 relative h-14 px-1 py-2">
                                            {/* Grid lines */}
                                            <div className="absolute inset-0 flex">
                                                {days.map((day, i) => (
                                                    <div
                                                        key={i}
                                                        className={`flex-1 border-r border-border/10 ${isToday(day) ? 'bg-primary/5' : ''
                                                            }`}
                                                    />
                                                ))}
                                            </div>

                                            {/* Today line */}
                                            {days.some(d => isToday(d)) && (
                                                <div
                                                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                                                    style={{
                                                        left: `${(differenceInDays(new Date(), startDate) / daysToShow) * 100}%`
                                                    }}
                                                />
                                            )}

                                            {/* Task Bar */}
                                            <motion.div
                                                initial={{ scaleX: 0 }}
                                                animate={{ scaleX: 1 }}
                                                className="absolute h-8 top-2 rounded-lg overflow-hidden shadow-sm"
                                                style={{
                                                    ...barStyle,
                                                    backgroundColor: getBarColor(task, project.color),
                                                    transformOrigin: 'left'
                                                }}
                                            >
                                                {/* Progress overlay */}
                                                <div
                                                    className="absolute inset-y-0 left-0 bg-black/20"
                                                    style={{ width: `${getProgress(task)}%` }}
                                                />

                                                {/* Label */}
                                                <div className="absolute inset-0 flex items-center px-2">
                                                    <span className="text-xs text-white font-medium truncate">
                                                        {getProgress(task)}%
                                                    </span>
                                                </div>
                                            </motion.div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ))
                )}
            </div>

            {/* Legend */}
            <div className="p-4 border-t border-border flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-3 rounded bg-gray-500"></div>
                    <span className="text-text-secondary">Pendiente</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-3 rounded bg-blue-500"></div>
                    <span className="text-text-secondary">En progreso</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-3 rounded bg-green-500"></div>
                    <span className="text-text-secondary">Completado</span>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                    <div className="w-0.5 h-4 bg-red-500"></div>
                    <span className="text-text-secondary">Hoy</span>
                </div>
            </div>
        </div>
    )
}
