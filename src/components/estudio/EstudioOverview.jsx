import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion } from 'framer-motion'
import {
    Music, Mic2, TrendingUp, Radio, Headphones, Sparkles,
    Clock, Disc3, ArrowRight
} from 'lucide-react'

export default function EstudioOverview({ userId }) {
    const [stats, setStats] = useState({
        songsInProgress: 3,
        sessionsThisWeek: 5,
        hoursProduced: 12,
        completedSongs: 8
    })

    const quickLinks = [
        { id: 'composition', icon: Music, label: 'Mentor Composición', color: 'bg-purple-500', desc: 'Ayuda con estructura y armonía' },
        { id: 'trends', icon: TrendingUp, label: 'Cazaemergentes', color: 'bg-blue-500', desc: 'Descubre nuevas tendencias' },
        { id: 'deconstructor', icon: Radio, label: 'Deconstructor', color: 'bg-green-500', desc: 'Analiza canciones' },
        { id: 'production', icon: Headphones, label: 'Mentor Producción', color: 'bg-orange-500', desc: 'Tips de Logic Pro y mezcla' },
        { id: 'suno', icon: Sparkles, label: 'Experto Suno', color: 'bg-pink-500', desc: 'Prompts para Suno AI' }
    ]

    const recentProjects = [
        { id: 1, title: 'Demo Acústico', status: 'writing', genre: 'Indie Folk', progress: 40 },
        { id: 2, title: 'Beat Electrónico', status: 'producing', genre: 'Electronic', progress: 65 },
        { id: 3, title: 'Balada Piano', status: 'idea', genre: 'Pop', progress: 15 }
    ]

    const getStatusColor = (status) => {
        switch (status) {
            case 'idea': return 'bg-yellow-500/20 text-yellow-400'
            case 'writing': return 'bg-blue-500/20 text-blue-400'
            case 'producing': return 'bg-purple-500/20 text-purple-400'
            case 'mixing': return 'bg-orange-500/20 text-orange-400'
            case 'done': return 'bg-green-500/20 text-green-400'
            default: return 'bg-gray-500/20 text-gray-400'
        }
    }

    const getStatusLabel = (status) => {
        switch (status) {
            case 'idea': return 'Idea'
            case 'writing': return 'Escribiendo'
            case 'producing': return 'Produciendo'
            case 'mixing': return 'Mezclando'
            case 'done': return 'Terminado'
            default: return status
        }
    }

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-purple-500">
                            <Disc3 size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.songsInProgress}</p>
                    <p className="text-sm text-text-secondary">Canciones en progreso</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-blue-500">
                            <Mic2 size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.sessionsThisWeek}</p>
                    <p className="text-sm text-text-secondary">Sesiones esta semana</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-green-500">
                            <Clock size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.hoursProduced}h</p>
                    <p className="text-sm text-text-secondary">Horas de producción</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-primary">
                            <Music size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.completedSongs}</p>
                    <p className="text-sm text-text-secondary">Canciones completadas</p>
                </motion.div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Links */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">
                        Herramientas
                    </h3>
                    <div className="space-y-3">
                        {quickLinks.map((link, i) => (
                            <motion.button
                                key={link.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="w-full flex items-center gap-4 p-4 bg-background rounded-lg hover:bg-surface-hover transition group"
                            >
                                <div className={`p-3 rounded-lg ${link.color}`}>
                                    <link.icon size={20} className="text-white" />
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="font-medium text-text-primary">{link.label}</p>
                                    <p className="text-sm text-text-secondary">{link.desc}</p>
                                </div>
                                <ArrowRight size={18} className="text-text-secondary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Recent Projects */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-text-primary">
                            Proyectos Recientes
                        </h3>
                        <button className="text-sm text-primary hover:underline">
                            Ver todos
                        </button>
                    </div>

                    <div className="space-y-4">
                        {recentProjects.map((project, i) => (
                            <motion.div
                                key={project.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-4 bg-background rounded-lg"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <p className="font-medium text-text-primary">{project.title}</p>
                                        <p className="text-sm text-text-secondary">{project.genre}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(project.status)}`}>
                                        {getStatusLabel(project.status)}
                                    </span>
                                </div>

                                {/* Progress bar */}
                                <div className="mt-3">
                                    <div className="flex justify-between text-xs text-text-secondary mb-1">
                                        <span>Progreso</span>
                                        <span>{project.progress}%</span>
                                    </div>
                                    <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${project.progress}%` }}
                                            transition={{ delay: 0.3, duration: 0.5 }}
                                            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Inspiration Quote */}
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-6 border border-primary/20">
                <p className="text-lg text-text-primary italic text-center">
                    "La música es el lenguaje del espíritu. Abre el secreto de la vida trayendo paz, aboliendo el conflicto."
                </p>
                <p className="text-sm text-text-secondary text-center mt-2">— Kahlil Gibran</p>
            </div>
        </div>
    )
}
