import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Sun, Moon, Heart, Target, Music, Video, Flame,
    ArrowRight, Calendar, CheckCircle2, Clock, TrendingUp
} from 'lucide-react'

export default function CentralDashboard({ onNavigate }) {
    const [greeting, setGreeting] = useState('')
    const [timeIcon, setTimeIcon] = useState(Sun)

    useEffect(() => {
        const hour = new Date().getHours()
        if (hour >= 5 && hour < 12) {
            setGreeting('Buenos días')
            setTimeIcon(Sun)
        } else if (hour >= 12 && hour < 18) {
            setGreeting('Buenas tardes')
            setTimeIcon(Sun)
        } else {
            setGreeting('Buenas noches')
            setTimeIcon(Moon)
        }
    }, [])

    const [stats] = useState({
        health: { score: 85, label: 'Salud', trend: '+5%' },
        projects: { score: 12, label: 'Tareas hoy', trend: '3 completadas' },
        content: { score: 5, label: 'Videos planeados', trend: '2 esta semana' },
        desarrollo: { score: 7, label: 'Días de racha', trend: 'En progreso' }
    })

    const rooms = [
        { id: 'salud', icon: Heart, label: 'Salud', color: 'bg-green-500', desc: 'Trackers y nutrición' },
        { id: 'proyectos', icon: Target, label: 'Proyectos', color: 'bg-blue-500', desc: 'Tareas y calendario' },
        { id: 'estudio', icon: Music, label: 'Estudio', color: 'bg-purple-500', desc: 'Música y producción' },
        { id: 'contenido', icon: Video, label: 'Contenido', color: 'bg-orange-500', desc: 'Crear y planificar' },
        { id: 'desarrollo', icon: Flame, label: 'Desarrollo', color: 'bg-red-500', desc: 'Crecimiento personal' }
    ]

    const todayPriorities = [
        { id: 1, text: 'Completar mezcla del demo', room: 'estudio', done: false },
        { id: 2, text: 'Journaling matutino', room: 'desarrollo', done: true },
        { id: 3, text: 'Grabar video de psicología', room: 'contenido', done: false },
        { id: 4, text: '30 min ejercicio', room: 'salud', done: true }
    ]

    const upcomingEvents = [
        { id: 1, title: 'Sesión de producción', time: '14:00', room: 'estudio' },
        { id: 2, title: 'Publicar reel', time: '18:00', room: 'contenido' },
        { id: 3, title: 'Reflexión nocturna', time: '22:00', room: 'desarrollo' }
    ]

    const TimeIcon = timeIcon

    return (
        <div className="space-y-6">
            {/* Welcome Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-primary/20 to-purple-600/20 rounded-xl p-6 border border-primary/30"
            >
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-primary rounded-xl flex items-center justify-center">
                        <TimeIcon size={28} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary">{greeting}, Guerrero 🔥</h1>
                        <p className="text-text-secondary">Tu centro de comando está listo. ¿Qué conquistamos hoy?</p>
                    </div>
                </div>
            </motion.div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center justify-between mb-2">
                        <Heart size={20} className="text-green-500" />
                        <span className="text-xs text-green-400">{stats.health.trend}</span>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.health.score}</p>
                    <p className="text-sm text-text-secondary">{stats.health.label}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center justify-between mb-2">
                        <Target size={20} className="text-blue-500" />
                        <span className="text-xs text-blue-400">{stats.projects.trend}</span>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.projects.score}</p>
                    <p className="text-sm text-text-secondary">{stats.projects.label}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center justify-between mb-2">
                        <Video size={20} className="text-orange-500" />
                        <span className="text-xs text-orange-400">{stats.content.trend}</span>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.content.score}</p>
                    <p className="text-sm text-text-secondary">{stats.content.label}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center justify-between mb-2">
                        <Flame size={20} className="text-red-500" />
                        <span className="text-xs text-red-400">{stats.desarrollo.trend}</span>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.desarrollo.score}</p>
                    <p className="text-sm text-text-secondary">{stats.desarrollo.label}</p>
                </motion.div>
            </div>

            {/* Room Quick Access */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {rooms.map((room, i) => (
                    <motion.button
                        key={room.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => onNavigate && onNavigate(room.id)}
                        className="bg-surface rounded-xl p-4 shadow-card border border-border text-center hover:border-primary/50 transition group"
                    >
                        <div className={`w-10 h-10 ${room.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                            <room.icon size={20} className="text-white" />
                        </div>
                        <p className="font-medium text-text-primary text-sm group-hover:text-primary transition">
                            {room.label}
                        </p>
                    </motion.button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Priorities */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-primary" />
                        Prioridades de Hoy
                    </h3>
                    <div className="space-y-3">
                        {todayPriorities.map(item => (
                            <div
                                key={item.id}
                                className={`flex items-center gap-3 p-3 rounded-lg ${item.done ? 'bg-green-500/10' : 'bg-background'
                                    }`}
                            >
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${item.done
                                        ? 'border-green-500 bg-green-500'
                                        : 'border-text-secondary'
                                    }`}>
                                    {item.done && <CheckCircle2 size={12} className="text-white" />}
                                </div>
                                <span className={`flex-1 text-sm ${item.done ? 'text-text-secondary line-through' : 'text-text-primary'
                                    }`}>
                                    {item.text}
                                </span>
                                <span className="text-xs text-text-secondary px-2 py-1 bg-surface rounded">
                                    {item.room}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Upcoming Events */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-primary" />
                        Próximos Eventos
                    </h3>
                    <div className="space-y-3">
                        {upcomingEvents.map(event => (
                            <div key={event.id} className="flex items-center gap-4 p-3 bg-background rounded-lg">
                                <div className="text-center min-w-[50px]">
                                    <p className="font-bold text-primary">{event.time}</p>
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-text-primary text-sm">{event.title}</p>
                                    <p className="text-xs text-text-secondary">{event.room}</p>
                                </div>
                                <ArrowRight size={16} className="text-text-secondary" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
