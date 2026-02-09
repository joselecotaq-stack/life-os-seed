import React, { useState, useEffect } from 'react'
import { supabase } from "../../lib/supabase"
import { motion } from 'framer-motion'

function HealthOverview({ userId }) {
    const [stats, setStats] = useState({
        mood: { current: null, trend: 0 },
        sleep: { avgHours: 0, quality: 'N/A' },
        habits: { active: 0, streakDays: 0 },
        stress: { current: 0, avgWeek: 0 },
        workouts: { thisWeek: 0, totalMinutes: 0 },
        meals: { today: 0, avgCalories: 0 }
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchOverviewData()
    }, [userId])

    const fetchOverviewData = async () => {
        try {
            const today = new Date().toISOString().split('T')[0]
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

            // Mood data
            const { data: moodData } = await supabase
                .from('mood_logs')
                .select('*')
                .eq('user_id', userId)
                .order('log_date', { ascending: false })
                .limit(7)

            // Sleep data
            const { data: sleepData } = await supabase
                .from('sleep_sessions')
                .select('*')
                .eq('user_id', userId)
                .gte('sleep_date', weekAgo)

            // Habits data
            const { data: habitsData } = await supabase
                .from('habit_trackers')
                .select('*')
                .eq('user_id', userId)
                .eq('active', true)

            // Stress data
            const { data: stressData } = await supabase
                .from('stress_logs')
                .select('*')
                .eq('user_id', userId)
                .gte('log_date', weekAgo)

            // Workout data
            const { data: workoutData } = await supabase
                .from('workout_logs')
                .select('*')
                .eq('user_id', userId)
                .gte('completed_at', weekAgo)

            // Meal data
            const { data: mealData } = await supabase
                .from('meal_logs')
                .select('*, recipes(*)')
                .eq('user_id', userId)
                .gte('logged_at', today)

            // Process data
            const avgSleep = sleepData?.length
                ? (sleepData.reduce((sum, s) => sum + (s.total_hours || 0), 0) / sleepData.length).toFixed(1)
                : 0

            const workoutsThisWeek = workoutData?.length || 0
            const totalMinutes = workoutData?.reduce((sum, w) => sum + (w.actual_duration_minutes || 0), 0) || 0

            const mealsToday = mealData?.length || 0

            setStats({
                mood: {
                    current: moodData?.[0]?.mood_color || null,
                    trend: moodData?.length || 0
                },
                sleep: {
                    avgHours: avgSleep,
                    quality: avgSleep >= 7 ? 'Buena' : avgSleep >= 5 ? 'Regular' : 'Mala'
                },
                habits: {
                    active: habitsData?.length || 0,
                    streakDays: 0 // calcular después
                },
                stress: {
                    current: stressData?.[0]?.stress_level || 0,
                    avgWeek: stressData?.length
                        ? (stressData.reduce((sum, s) => sum + s.stress_level, 0) / stressData.length).toFixed(1)
                        : 0
                },
                workouts: {
                    thisWeek: workoutsThisWeek,
                    totalMinutes: totalMinutes
                },
                meals: {
                    today: mealsToday,
                    avgCalories: 0 // calcular con recetas
                }
            })

            setLoading(false)
        } catch (error) {
            console.error('Error fetching overview:', error)
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-text-secondary">Cargando resumen...</div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-garamond font-bold text-text-primary mb-2">
                    Resumen de Salud
                </h2>
                <p className="text-text-secondary">
                    Vista general de tus métricas de salud de los últimos 7 días
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Mood Card */}
                <StatCard
                    title="Estado de Ánimo"
                    icon="😊"
                    value={stats.mood.current ? '✓ Registrado' : 'Sin registro'}
                    subtitle={`${stats.mood.trend} entradas esta semana`}
                    color="blue"
                />

                {/* Sleep Card */}
                <StatCard
                    title="Sueño"
                    icon="😴"
                    value={`${stats.sleep.avgHours}h`}
                    subtitle={`Calidad: ${stats.sleep.quality}`}
                    color="purple"
                />

                {/* Habits Card */}
                <StatCard
                    title="Hábitos"
                    icon="✨"
                    value={`${stats.habits.active} activos`}
                    subtitle="Monitoreando progreso"
                    color="green"
                />

                {/* Stress Card */}
                <StatCard
                    title="Estrés"
                    icon="🎯"
                    value={`${stats.stress.avgWeek}/10`}
                    subtitle="Promedio semanal"
                    color="orange"
                />

                {/* Workouts Card */}
                <StatCard
                    title="Ejercicio"
                    icon="💪"
                    value={`${stats.workouts.thisWeek} sesiones`}
                    subtitle={`${stats.workouts.totalMinutes} min totales`}
                    color="red"
                />

                {/* Nutrition Card */}
                <StatCard
                    title="Nutrición"
                    icon="🍽️"
                    value={`${stats.meals.today} comidas hoy`}
                    subtitle="Tracking activo"
                    color="yellow"
                />
            </div>

            {/* Quick Actions */}
            <div className="bg-surface-primary border border-border-primary rounded-xl p-6">
                <h3 className="font-garamond font-semibold text-lg mb-4 text-text-primary">
                    Acciones Rápidas
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <QuickActionBtn icon="😊" label="Registrar Ánimo" />
                    <QuickActionBtn icon="😴" label="Log Sueño" />
                    <QuickActionBtn icon="💪" label="Iniciar Rutina" />
                    <QuickActionBtn icon="🍽️" label="Agregar Comida" />
                </div>
            </div>
        </div>
    )
}

function StatCard({ title, icon, value, subtitle, color }) {
    const colorClasses = {
        blue: 'border-blue-500/20 bg-blue-500/5',
        purple: 'border-purple-500/20 bg-purple-500/5',
        green: 'border-green-500/20 bg-green-500/5',
        orange: 'border-orange-500/20 bg-orange-500/5',
        red: 'border-red-500/20 bg-red-500/5',
        yellow: 'border-yellow-500/20 bg-yellow-500/5'
    }

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className={`border rounded-xl p-5 ${colorClasses[color]}`}
        >
            <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{icon}</span>
                <h3 className="font-medium text-text-primary">{title}</h3>
            </div>
            <div className="text-2xl font-bold text-text-primary mb-1">{value}</div>
            <div className="text-sm text-text-secondary">{subtitle}</div>
        </motion.div>
    )
}

function QuickActionBtn({ icon, label }) {
    return (
        <button className="flex flex-col items-center gap-2 p-4 bg-surface-hover hover:bg-surface border border-border-primary rounded-lg transition-colors">
            <span className="text-2xl">{icon}</span>
            <span className="text-xs text-text-secondary">{label}</span>
        </button>
    )
}

export default HealthOverview
