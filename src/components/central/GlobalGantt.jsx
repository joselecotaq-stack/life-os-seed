import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Heart, Target, Music, Video, Flame,
    ChevronLeft, ChevronRight, Calendar
} from 'lucide-react'

export default function GlobalGantt() {
    const [viewMonth, setViewMonth] = useState(new Date())

    const rooms = {
        salud: { icon: Heart, color: '#22c55e', label: 'Salud' },
        proyectos: { icon: Target, color: '#3b82f6', label: 'Proyectos' },
        estudio: { icon: Music, color: '#a855f7', label: 'Estudio' },
        contenido: { icon: Video, color: '#f97316', label: 'Contenido' },
        desarrollo: { icon: Flame, color: '#ef4444', label: 'Desarrollo' }
    }

    const milestones = [
        { id: 1, title: 'Lanzar EP de 5 canciones', room: 'estudio', startWeek: 1, endWeek: 8, progress: 60 },
        { id: 2, title: '10K seguidores Instagram', room: 'contenido', startWeek: 1, endWeek: 12, progress: 45 },
        { id: 3, title: 'Curso de producción musical', room: 'estudio', startWeek: 3, endWeek: 10, progress: 30 },
        { id: 4, title: 'Integrar sombra personal', room: 'desarrollo', startWeek: 1, endWeek: 16, progress: 25 },
        { id: 5, title: 'Corrida 5K sin parar', room: 'salud', startWeek: 1, endWeek: 6, progress: 80 },
        { id: 6, title: 'Sistema de productividad', room: 'proyectos', startWeek: 2, endWeek: 5, progress: 90 },
        { id: 7, title: 'Ebook de psicología', room: 'contenido', startWeek: 4, endWeek: 12, progress: 15 }
    ]

    const weeks = Array.from({ length: 16 }, (_, i) => i + 1)
    const currentWeek = 4 // Mock current week

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Calendar size={20} className="text-primary" />
                    <h3 className="font-semibold text-text-primary">Roadmap de Vida (Q1 2026)</h3>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2 bg-surface rounded-lg hover:bg-surface-hover transition">
                        <ChevronLeft size={18} className="text-text-secondary" />
                    </button>
                    <span className="text-sm text-text-secondary px-3">Semana {currentWeek} de 16</span>
                    <button className="p-2 bg-surface rounded-lg hover:bg-surface-hover transition">
                        <ChevronRight size={18} className="text-text-secondary" />
                    </button>
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4">
                {Object.entries(rooms).map(([key, room]) => (
                    <div key={key} className="flex items-center gap-2">
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: room.color }}
                        />
                        <span className="text-xs text-text-secondary">{room.label}</span>
                    </div>
                ))}
            </div>

            {/* Gantt Chart */}
            <div className="bg-surface rounded-xl p-4 shadow-card border border-border overflow-x-auto">
                {/* Week Headers */}
                <div className="flex border-b border-border pb-2 mb-4 min-w-[900px]">
                    <div className="w-48 flex-shrink-0" />
                    {weeks.map(week => (
                        <div
                            key={week}
                            className={`flex-1 text-center text-xs ${week === currentWeek
                                    ? 'text-primary font-bold'
                                    : 'text-text-secondary'
                                }`}
                        >
                            S{week}
                        </div>
                    ))}
                </div>

                {/* Current Week Indicator */}
                <div className="relative min-w-[900px]">
                    <div
                        className="absolute top-0 bottom-0 w-0.5 bg-primary/50 z-10"
                        style={{ left: `calc(192px + ${((currentWeek - 1) / 16) * (100 - (192 / 900 * 100))}%)` }}
                    />

                    {/* Milestones */}
                    <div className="space-y-3">
                        {milestones.map(milestone => {
                            const room = rooms[milestone.room]
                            const RoomIcon = room.icon
                            const startPercent = ((milestone.startWeek - 1) / 16) * 100
                            const widthPercent = ((milestone.endWeek - milestone.startWeek + 1) / 16) * 100

                            return (
                                <motion.div
                                    key={milestone.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-center"
                                >
                                    {/* Label */}
                                    <div className="w-48 flex-shrink-0 pr-4">
                                        <div className="flex items-center gap-2">
                                            <RoomIcon size={14} style={{ color: room.color }} />
                                            <span className="text-sm text-text-primary truncate">
                                                {milestone.title}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Bar Container */}
                                    <div className="flex-1 relative h-8">
                                        {/* Background Bar */}
                                        <div
                                            className="absolute h-6 rounded-lg opacity-20"
                                            style={{
                                                left: `${startPercent}%`,
                                                width: `${widthPercent}%`,
                                                backgroundColor: room.color
                                            }}
                                        />

                                        {/* Progress Bar */}
                                        <div
                                            className="absolute h-6 rounded-lg flex items-center px-2"
                                            style={{
                                                left: `${startPercent}%`,
                                                width: `${widthPercent * (milestone.progress / 100)}%`,
                                                backgroundColor: room.color
                                            }}
                                        >
                                            <span className="text-xs text-white font-medium">
                                                {milestone.progress}%
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-surface rounded-xl p-4 border border-border text-center">
                    <p className="text-2xl font-bold text-green-500">2</p>
                    <p className="text-xs text-text-secondary">En camino (80%+)</p>
                </div>
                <div className="bg-surface rounded-xl p-4 border border-border text-center">
                    <p className="text-2xl font-bold text-yellow-500">3</p>
                    <p className="text-xs text-text-secondary">En progreso</p>
                </div>
                <div className="bg-surface rounded-xl p-4 border border-border text-center">
                    <p className="text-2xl font-bold text-orange-500">2</p>
                    <p className="text-xs text-text-secondary">Necesitan atención</p>
                </div>
                <div className="bg-surface rounded-xl p-4 border border-border text-center">
                    <p className="text-2xl font-bold text-primary">12</p>
                    <p className="text-xs text-text-secondary">Semanas restantes</p>
                </div>
            </div>
        </div>
    )
}
