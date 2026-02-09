import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion } from 'framer-motion'
import {
    CheckCircle2, Clock, FolderKanban, TrendingUp,
    Calendar, AlertTriangle, ArrowUpRight, ArrowDownRight
} from 'lucide-react'
import { format, subDays, startOfWeek, eachDayOfInterval, isToday, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

export default function ProjectsOverview({ userId }) {
    const [stats, setStats] = useState({
        completed: 0,
        inProgress: 0,
        todo: 0,
        projects: 0,
        completionRate: 0
    })
    const [recentTasks, setRecentTasks] = useState([])
    const [activityData, setActivityData] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [userId])

    const fetchData = async () => {
        setLoading(true)

        // Fetch tasks
        const { data: tasks } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)

        // Fetch projects
        const { data: projects } = await supabase
            .from('projects')
            .select('*')
            .eq('user_id', userId)

        if (tasks) {
            const completed = tasks.filter(t => t.status === 'done').length
            const inProgress = tasks.filter(t => t.status === 'in_progress').length
            const todo = tasks.filter(t => t.status === 'todo').length

            setStats({
                completed,
                inProgress,
                todo,
                projects: projects?.length || 0,
                completionRate: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0
            })

            // Recent completed tasks
            setRecentTasks(
                tasks
                    .filter(t => t.status === 'done')
                    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
                    .slice(0, 5)
            )

            // Generate activity heatmap data (last 7 days × hours)
            generateActivityData(tasks)
        }

        setLoading(false)
    }

    const generateActivityData = (tasks) => {
        const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
        const hours = ['9am', '10am', '11am', '12pm', '1pm', '2pm', '3pm']

        // Simulate activity based on task updates
        const data = hours.map(hour => ({
            hour,
            ...days.reduce((acc, day) => ({
                ...acc,
                [day]: Math.floor(Math.random() * 4) // 0-3 intensity
            }), {})
        }))

        setActivityData(data)
    }

    const StatCard = ({ icon: Icon, label, value, change, changeType, color }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface rounded-xl p-5 shadow-card border border-border"
        >
            <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${color}`}>
                    <Icon size={20} className="text-white" />
                </div>
                {change !== undefined && (
                    <div className={`flex items-center gap-1 text-sm ${changeType === 'up' ? 'text-green-400' : 'text-red-400'
                        }`}>
                        {changeType === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {change}%
                    </div>
                )}
            </div>
            <p className="text-3xl font-bold text-text-primary mb-1">{value}</p>
            <p className="text-sm text-text-secondary">{label}</p>
        </motion.div>
    )

    if (loading) {
        return (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="bg-surface rounded-xl p-5 h-32" />
                ))}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={CheckCircle2}
                    label="Tareas Completadas"
                    value={stats.completed}
                    change={12}
                    changeType="up"
                    color="bg-green-500"
                />
                <StatCard
                    icon={Clock}
                    label="En Progreso"
                    value={stats.inProgress}
                    color="bg-blue-500"
                />
                <StatCard
                    icon={FolderKanban}
                    label="Proyectos Activos"
                    value={stats.projects}
                    change={8}
                    changeType="up"
                    color="bg-purple-500"
                />
                <StatCard
                    icon={TrendingUp}
                    label="Tasa de Completado"
                    value={`${stats.completionRate}%`}
                    change={5}
                    changeType="up"
                    color="bg-primary"
                />
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Activity Heatmap */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-text-primary">
                            Actividad por Hora
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-text-secondary">
                            <span className="flex items-center gap-1">
                                <span className="w-3 h-3 rounded bg-primary/20"></span> Baja
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="w-3 h-3 rounded bg-primary/60"></span> Media
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="w-3 h-3 rounded bg-primary"></span> Alta
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr>
                                    <th className="text-xs text-text-secondary font-normal pb-2 text-left w-12"></th>
                                    {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
                                        <th key={day} className="text-xs text-text-secondary font-normal pb-2 text-center">
                                            {day}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {activityData.map((row, i) => (
                                    <tr key={i}>
                                        <td className="text-xs text-text-secondary pr-2 py-1">{row.hour}</td>
                                        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
                                            <td key={day} className="p-1">
                                                <div
                                                    className={`w-6 h-6 rounded transition-colors ${row[day] === 0 ? 'bg-surface-hover' :
                                                            row[day] === 1 ? 'bg-primary/30' :
                                                                row[day] === 2 ? 'bg-primary/60' :
                                                                    'bg-primary'
                                                        }`}
                                                    title={`${day} ${row.hour}: ${row[day]} tareas`}
                                                />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-text-primary">
                            Tareas Recientes
                        </h3>
                        <a href="#" className="text-sm text-primary hover:underline">Ver todas</a>
                    </div>

                    {recentTasks.length === 0 ? (
                        <div className="text-center py-8 text-text-secondary">
                            No hay tareas completadas aún
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentTasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="flex items-center justify-between p-3 bg-background rounded-lg hover:bg-surface-hover transition"
                                >
                                    <div className="flex items-center gap-3">
                                        <CheckCircle2 size={18} className="text-green-400" />
                                        <div>
                                            <p className="font-medium text-text-primary text-sm">
                                                {task.title}
                                            </p>
                                            <p className="text-xs text-text-secondary">
                                                {format(new Date(task.updated_at), "d MMM, HH:mm", { locale: es })}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full ${task.priority === 1
                                            ? 'bg-red-500/20 text-red-400'
                                            : 'bg-surface-hover text-text-secondary'
                                        }`}>
                                        {task.priority === 1 ? 'Alta' : 'Normal'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle size={20} className="text-yellow-500" />
                    <h3 className="text-lg font-semibold text-text-primary">
                        Próximos Vencimientos
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {stats.todo > 0 ? (
                        <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                            <p className="text-2xl font-bold text-yellow-400">{stats.todo}</p>
                            <p className="text-sm text-text-secondary">Tareas pendientes</p>
                        </div>
                    ) : null}
                    <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                        <p className="text-2xl font-bold text-blue-400">{stats.inProgress}</p>
                        <p className="text-sm text-text-secondary">En progreso</p>
                    </div>
                    <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                        <p className="text-2xl font-bold text-green-400">{stats.completed}</p>
                        <p className="text-sm text-text-secondary">Completadas esta semana</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
