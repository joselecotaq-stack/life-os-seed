import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'

function BreakReminder({ userId }) {
    const [showReminder, setShowReminder] = useState(false)
    const [lastActivity, setLastActivity] = useState(null)
    const [breaksToday, setBreaksToday] = useState(0)
    const [showMicroRoutine, setShowMicroRoutine] = useState(false)

    useEffect(() => {
        checkLastActivity()

        // Check cada 30 minutos
        const interval = setInterval(checkLastActivity, 30 * 60 * 1000)

        return () => clearInterval(interval)
    }, [userId])

    const checkLastActivity = async () => {
        try {
            const now = new Date()
            const today = now.toISOString().split('T')[0]

            // Obtener última actividad (workout o break)
            const { data: lastWorkout } = await supabase
                .from('workout_logs')
                .select('completed_at')
                .eq('user_id', userId)
                .order('completed_at', { ascending: false })
                .limit(1)
                .single()

            const { data: lastBreak } = await supabase
                .from('activity_breaks')
                .select('completed_at')
                .eq('user_id', userId)
                .order('completed_at', { ascending: false })
                .limit(1)
                .single()

            // Determinar cuál fue la última actividad
            const workoutTime = lastWorkout?.completed_at ? new Date(lastWorkout.completed_at) : null
            const breakTime = lastBreak?.completed_at ? new Date(lastBreak.completed_at) : null

            const lastActivityTime = [workoutTime, breakTime]
                .filter(Boolean)
                .sort((a, b) => b - a)[0] || null

            setLastActivity(lastActivityTime)

            // Si han pasado más de 2 horas, mostrar recordatorio
            if (lastActivityTime) {
                const hoursSince = (now - lastActivityTime) / (1000 * 60 * 60)
                if (hoursSince >= 2) {
                    setShowReminder(true)
                }
            } else {
                // Primera vez en el día
                setShowReminder(true)
            }

            // Contar breaks de hoy
            const { data: todayBreaks, error } = await supabase
                .from('activity_breaks')
                .select('id')
                .eq('user_id', userId)
                .gte('started_at', `${today}T00:00:00`)
                .not('completed_at', 'is', null)

            if (!error) {
                setBreaksToday(todayBreaks?.length || 0)
            }
        } catch (error) {
            console.error('Error checking activity:', error)
        }
    }

    const dismissReminder = () => {
        setShowReminder(false)
    }

    const startMicroRoutine = () => {
        setShowMicroRoutine(true)
        setShowReminder(false)
    }

    const logQuickBreak = async (type, duration = 5) => {
        try {
            const now = new Date()
            const { error } = await supabase
                .from('activity_breaks')
                .insert({
                    user_id: userId,
                    break_type: type,
                    started_at: new Date(now - duration * 60 * 1000).toISOString(),
                    completed_at: now.toISOString(),
                    duration_minutes: duration
                })

            if (error) throw error

            setBreaksToday(prev => prev + 1)
            setShowReminder(false)
            setLastActivity(now)
        } catch (error) {
            console.error('Error logging break:', error)
        }
    }

    const getTimeSinceLastActivity = () => {
        if (!lastActivity) return 'más de 2 horas'

        const hours = Math.floor((new Date() - lastActivity) / (1000 * 60 * 60))
        const minutes = Math.floor(((new Date() - lastActivity) % (1000 * 60 * 60)) / (1000 * 60))

        if (hours > 0) return `${hours}h ${minutes}m`
        return `${minutes}m`
    }

    return (
        <>
            {/* Banner de recordatorio */}
            <AnimatePresence>
                {showReminder && (
                    <motion.div
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-2xl px-4"
                    >
                        <div className="bg-gradient-to-r from-orange-500/90 to-red-500/90 backdrop-blur-lg border border-orange-300/50 rounded-2xl p-4 shadow-2xl">
                            <div className="flex items-center gap-4">
                                <div className="text-4xl">🚶</div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-white mb-1">
                                        ¡Hora de Moverte!
                                    </h3>
                                    <p className="text-white/90 text-sm">
                                        Llevas {getTimeSinceLastActivity()} sin moverte. Tu cuerpo necesita un break.
                                    </p>
                                    <p className="text-white/70 text-xs mt-1">
                                        Breaks hoy: {breaksToday} | Evita el Tech Neck y mejora tu circulación
                                    </p>
                                </div>
                                <button
                                    onClick={dismissReminder}
                                    className="text-white/70 hover:text-white transition-colors"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="flex gap-2 mt-3">
                                <button
                                    onClick={startMicroRoutine}
                                    className="flex-1 bg-white text-orange-600 hover:bg-orange-50 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                                >
                                    💪 Micro-Rutina (5 min)
                                </button>
                                <button
                                    onClick={() => logQuickBreak('stretch', 2)}
                                    className="flex-1 bg-white/20 text-white hover:bg-white/30 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                                >
                                    🧘 Estiré (2 min)
                                </button>
                                <button
                                    onClick={() => logQuickBreak('walk', 5)}
                                    className="flex-1 bg-white/20 text-white hover:bg-white/30 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                                >
                                    🚶 Caminé (5 min)
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal de micro-rutina */}
            {showMicroRoutine && (
                <MicroRoutineModal
                    userId={userId}
                    onClose={() => {
                        setShowMicroRoutine(false)
                        checkLastActivity()
                    }}
                />
            )}
        </>
    )
}

// Componente de micro-rutina
function MicroRoutineModal({ userId, onClose }) {
    const [currentExercise, setCurrentExercise] = useState(0)
    const [isResting, setIsResting] = useState(false)
    const [timeLeft, setTimeLeft] = useState(30)
    const [completedExercises, setCompletedExercises] = useState([])

    const microExercises = [
        { name: 'Marcha en el lugar', duration: 30, rest: 10, icon: '🚶' },
        { name: 'Rotación de hombros', duration: 30, rest: 10, icon: '💪' },
        { name: 'Retracción cervical', duration: 20, rest: 10, icon: '🦒' },
        { name: 'Sentadillas asistidas', duration: 30, rest: 10, icon: '🏋️' },
        { name: 'Estiramiento de pecho', duration: 20, rest: 0, icon: '🤸' }
    ]

    useEffect(() => {
        if (timeLeft === 0) {
            if (isResting) {
                // Terminar descanso, siguiente ejercicio
                setIsResting(false)
                if (currentExercise < microExercises.length - 1) {
                    setCurrentExercise(prev => prev + 1)
                    setTimeLeft(microExercises[currentExercise + 1].duration)
                } else {
                    // Rutina completada
                    finishMicroRoutine()
                }
            } else {
                // Ejercicio completado, iniciar descanso
                const exercise = microExercises[currentExercise]
                setCompletedExercises(prev => [...prev, exercise.name])

                if (exercise.rest > 0) {
                    setIsResting(true)
                    setTimeLeft(exercise.rest)
                } else {
                    finishMicroRoutine()
                }
            }
            return
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1)
        }, 1000)

        return () => clearInterval(timer)
    }, [timeLeft, isResting, currentExercise])

    const finishMicroRoutine = async () => {
        try {
            const now = new Date()
            const { error } = await supabase
                .from('activity_breaks')
                .insert({
                    user_id: userId,
                    break_type: 'micro_routine',
                    started_at: new Date(now - 5 * 60 * 1000).toISOString(),
                    completed_at: now.toISOString(),
                    duration_minutes: 5,
                    exercises_done: completedExercises
                })

            if (error) throw error

            alert('🎉 ¡Micro-rutina completada! Tu cuerpo te lo agradece.')
            onClose()
        } catch (error) {
            console.error('Error saving micro-routine:', error)
            onClose()
        }
    }

    const skipExercise = () => {
        if (currentExercise < microExercises.length - 1) {
            setCurrentExercise(prev => prev + 1)
            setTimeLeft(microExercises[currentExercise + 1].duration)
            setIsResting(false)
        } else {
            finishMicroRoutine()
        }
    }

    const exercise = microExercises[currentExercise]

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-surface-primary border border-border-primary rounded-2xl p-8 max-w-lg w-full"
            >
                <div className="text-center">
                    <div className="text-6xl mb-4">{exercise.icon}</div>
                    <h2 className="text-2xl font-garamond font-bold text-text-primary mb-2">
                        {isResting ? '😮‍💨 Descansa' : exercise.name}
                    </h2>
                    <p className="text-text-secondary mb-6">
                        Ejercicio {currentExercise + 1} de {microExercises.length}
                    </p>

                    {/* Timer circular */}
                    <div className="relative w-40 h-40 mx-auto mb-6">
                        <svg className="transform -rotate-90 w-full h-full">
                            <circle
                                cx="80"
                                cy="80"
                                r="70"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="none"
                                className="text-surface"
                            />
                            <circle
                                cx="80"
                                cy="80"
                                r="70"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="none"
                                strokeDasharray={`${2 * Math.PI * 70}`}
                                strokeDashoffset={`${2 * Math.PI * 70 * (1 - timeLeft / (isResting ? exercise.rest : exercise.duration))}`}
                                className="text-primary transition-all duration-1000"
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-5xl font-bold text-text-primary">{timeLeft}</span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={skipExercise}
                            className="flex-1 bg-surface hover:bg-surface-hover text-text-secondary py-3 rounded-lg font-semibold transition-colors"
                        >
                            ⏭️ Saltar
                        </button>
                        <button
                            onClick={onClose}
                            className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 py-3 rounded-lg font-semibold transition-colors"
                        >
                            ❌ Cancelar
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}

export default BreakReminder
