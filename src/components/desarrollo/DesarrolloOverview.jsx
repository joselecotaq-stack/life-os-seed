import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Flame, BookOpen, Moon, Sun, Target, Sparkles,
    ArrowRight, TrendingUp, Heart
} from 'lucide-react'

export default function DesarrolloOverview({ userId }) {
    const [stats] = useState({
        journalEntries: 23,
        practicesCompleted: 45,
        currentStreak: 7,
        insightsLogged: 12
    })

    const dailyPrompt = {
        question: "¿Qué sombra personal estás evitando enfrentar hoy?",
        source: "Reflexión Junguiana"
    }

    const quickLinks = [
        { id: 'chaman', icon: Flame, label: 'El Chamán', color: 'bg-purple-600', desc: 'Guía espiritual y sabiduría ancestral' },
        { id: 'journaling', icon: BookOpen, label: 'Práctica + Journaling', color: 'bg-blue-500', desc: 'Reflexión diaria y meditación' },
        { id: 'consejo', icon: Target, label: 'Consejo de Guerra', color: 'bg-red-500', desc: 'Toma decisiones con arquetipos' }
    ]

    const recentInsights = [
        { id: 1, date: 'Hoy', insight: 'Mi miedo al rechazo viene de necesitar validación externa', archetype: 'Sombra' },
        { id: 2, date: 'Ayer', insight: 'Cuando estoy en flow, el tiempo desaparece - seguir esa pista', archetype: 'Sabio' },
        { id: 3, date: 'Hace 3 días', insight: 'La disciplina no es castigo, es amor propio', archetype: 'Guerrero' }
    ]

    const stoicReminder = {
        quote: "No pretendas que las cosas ocurran como tú quieres. Desea, más bien, que se produzcan tal como se producen, y serás feliz.",
        author: "Epicteto"
    }

    return (
        <div className="space-y-6">
            {/* Daily Reflection */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-xl p-6 border border-purple-500/20"
            >
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                        <Sparkles size={20} className="text-white" />
                    </div>
                    <div>
                        <p className="text-xs text-purple-300">{dailyPrompt.source}</p>
                        <p className="text-sm text-text-secondary">Reflexión del día</p>
                    </div>
                </div>
                <p className="text-xl font-medium text-text-primary italic">
                    "{dailyPrompt.question}"
                </p>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-blue-500">
                            <BookOpen size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.journalEntries}</p>
                    <p className="text-sm text-text-secondary">Entradas de diario</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-green-500">
                            <Target size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.practicesCompleted}</p>
                    <p className="text-sm text-text-secondary">Prácticas completadas</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-orange-500">
                            <Flame size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.currentStreak}</p>
                    <p className="text-sm text-text-secondary">Días de racha</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-purple-500">
                            <Heart size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.insightsLogged}</p>
                    <p className="text-sm text-text-secondary">Insights registrados</p>
                </motion.div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {quickLinks.map((link, i) => (
                    <motion.button
                        key={link.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * i }}
                        className="bg-surface rounded-xl p-5 shadow-card border border-border text-left hover:border-primary/50 transition group"
                    >
                        <div className={`w-12 h-12 ${link.color} rounded-xl flex items-center justify-center mb-4`}>
                            <link.icon size={24} className="text-white" />
                        </div>
                        <h3 className="font-semibold text-text-primary group-hover:text-primary transition">
                            {link.label}
                        </h3>
                        <p className="text-sm text-text-secondary mt-1">{link.desc}</p>
                        <ArrowRight size={16} className="mt-3 text-text-secondary group-hover:text-primary transition" />
                    </motion.button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Insights */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Sparkles size={18} />
                        Insights Recientes
                    </h3>
                    <div className="space-y-3">
                        {recentInsights.map(item => (
                            <div key={item.id} className="p-3 bg-background rounded-lg border-l-2 border-purple-500">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs text-text-secondary">{item.date}</span>
                                    <span className="px-2 py-0.5 rounded-full text-xs bg-purple-500/20 text-purple-400">
                                        {item.archetype}
                                    </span>
                                </div>
                                <p className="text-sm text-text-primary">{item.insight}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Stoic Reminder */}
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <div className="flex items-center gap-2 mb-4">
                        <Sun size={18} className="text-yellow-500" />
                        <h3 className="text-lg font-semibold text-text-primary">Recordatorio Estoico</h3>
                    </div>
                    <blockquote className="italic text-text-primary text-lg leading-relaxed mb-4">
                        "{stoicReminder.quote}"
                    </blockquote>
                    <p className="text-sm text-text-secondary text-right">— {stoicReminder.author}</p>
                </div>
            </div>
        </div>
    )
}
