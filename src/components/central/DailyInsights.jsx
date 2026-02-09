import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Sparkles, TrendingUp, AlertCircle, Lightbulb,
    Moon, Heart, Brain, Zap
} from 'lucide-react'

export default function DailyInsights() {
    const [insights] = useState([
        {
            id: 1,
            type: 'correlation',
            icon: Moon,
            color: 'text-blue-400',
            bgColor: 'bg-blue-500/10',
            title: 'Patrón detectado',
            message: 'Cuando duermes +7 horas, tu productividad al día siguiente aumenta 40%. Anoche dormiste 6.5h.',
            action: 'Prioriza descanso esta noche'
        },
        {
            id: 2,
            type: 'suggestion',
            icon: Lightbulb,
            color: 'text-yellow-400',
            bgColor: 'bg-yellow-500/10',
            title: 'Sugerencia',
            message: 'Llevas 3 días sin ejercicio. Tu nivel de estrés ha subido ligeramente.',
            action: 'Programa 20 min hoy'
        },
        {
            id: 3,
            type: 'achievement',
            icon: TrendingUp,
            color: 'text-green-400',
            bgColor: 'bg-green-500/10',
            title: '¡Logro!',
            message: 'Has completado 7 días seguidos de journaling. Tu racha más larga fue 12 días.',
            action: 'Sigue así, vas por buen camino'
        },
        {
            id: 4,
            type: 'warning',
            icon: AlertCircle,
            color: 'text-orange-400',
            bgColor: 'bg-orange-500/10',
            title: 'Atención',
            message: '3 tareas de proyectos llevan +5 días sin movimiento. Considera revisarlas.',
            action: 'Ir a Proyectos'
        }
    ])

    const dailyFocus = {
        area: 'Desarrollo Personal',
        icon: Brain,
        reason: 'Basado en tu estado emocional reciente, hoy es buen día para trabajo interno.',
        suggestion: 'Dedica 15 min al Consejo de Guerra para clarificar una decisión pendiente.'
    }

    const energyTip = {
        time: 'Ahora (tarde)',
        level: 'medio-alto',
        suggestion: 'Es buen momento para tareas creativas. Tu energía baja después de las 18:00.'
    }

    return (
        <div className="space-y-6">
            {/* Daily Focus */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-xl p-6 border border-purple-500/20"
            >
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                        <dailyFocus.icon size={24} className="text-white" />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles size={16} className="text-purple-400" />
                            <p className="text-sm text-purple-300">Foco sugerido para hoy</p>
                        </div>
                        <h3 className="text-lg font-bold text-text-primary mb-2">{dailyFocus.area}</h3>
                        <p className="text-sm text-text-secondary mb-3">{dailyFocus.reason}</p>
                        <p className="text-sm text-purple-300 italic">💡 {dailyFocus.suggestion}</p>
                    </div>
                </div>
            </motion.div>

            {/* Energy Status */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-surface rounded-xl p-5 shadow-card border border-border"
            >
                <div className="flex items-center gap-3 mb-3">
                    <Zap size={20} className="text-yellow-500" />
                    <h3 className="font-semibold text-text-primary">Tu Energía</h3>
                    <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full">
                        {energyTip.level}
                    </span>
                </div>
                <p className="text-sm text-text-secondary">{energyTip.suggestion}</p>
            </motion.div>

            {/* Insights List */}
            <div className="space-y-4">
                <h3 className="font-semibold text-text-primary flex items-center gap-2">
                    <Brain size={18} />
                    Insights del Día
                </h3>

                {insights.map((insight, i) => (
                    <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`${insight.bgColor} rounded-xl p-4 border border-${insight.color.replace('text-', '')}/20`}
                    >
                        <div className="flex items-start gap-3">
                            <insight.icon size={20} className={insight.color} />
                            <div className="flex-1">
                                <p className={`text-sm font-medium ${insight.color}`}>{insight.title}</p>
                                <p className="text-sm text-text-primary mt-1">{insight.message}</p>
                                <p className="text-xs text-text-secondary mt-2 flex items-center gap-1">
                                    <span>→</span> {insight.action}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}
