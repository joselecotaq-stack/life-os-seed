import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion } from 'framer-motion'
import ExerciseItem from './ExerciseItem'

function ExerciseTab({ userId }) {
    const [routine, setRoutine] = useState(null)
    const [exercises, setExercises] = useState([])
    const [completedExercises, setCompletedExercises] = useState(new Set())
    const [loading, setLoading] = useState(true)
    const [workoutStartTime, setWorkoutStartTime] = useState(null)
    const [elapsedTime, setElapsedTime] = useState(0)

    useEffect(() => {
        fetchActiveRoutine()
    }, [userId])

    // Timer effect
    useEffect(() => {
        let interval
        if (workoutStartTime) {
            interval = setInterval(() => {
                setElapsedTime(Math.floor((new Date() - workoutStartTime) / 1000))
            }, 1000)
        } else {
            setElapsedTime(0)
        }
        return () => clearInterval(interval)
    }, [workoutStartTime])

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`
    }

    const fetchActiveRoutine = async () => {
        try {
            const { data: routineData, error: routineError } = await supabase
                .from('exercise_routines')
                .select('*')
                .eq('user_id', userId)
                .eq('is_active', true)
                .single()

            if (routineError) throw routineError
            setRoutine(routineData)

            const { data: routineExercises, error: exercisesError } = await supabase
                .from('routine_exercises')
                .select(`*, exercises (*)`)
                .eq('routine_id', routineData.id)
                .order('order_index', { ascending: true })

            if (exercisesError) throw exercisesError
            setExercises(routineExercises)
            setLoading(false)
        } catch (error) {
            console.error('Error fetching routine:', error)
            setLoading(false)
        }
    }

    const startWorkout = () => setWorkoutStartTime(new Date())

    const toggleExerciseComplete = (exerciseId) => {
        const newCompleted = new Set(completedExercises)
        if (newCompleted.has(exerciseId)) {
            newCompleted.delete(exerciseId)
        } else {
            newCompleted.add(exerciseId)
        }
        setCompletedExercises(newCompleted)
    }

    const finishWorkout = async () => {
        if (!workoutStartTime) return
        const endTime = new Date()
        const durationMinutes = Math.round((endTime - workoutStartTime) / 1000 / 60)

        try {
            const { error } = await supabase
                .from('workout_logs')
                .insert({
                    user_id: userId,
                    routine_id: routine.id,
                    completed_at: endTime.toISOString(),
                    actual_duration_minutes: durationMinutes,
                    exercises_completed: Array.from(completedExercises).map(id => ({ exercise_id: id }))
                })

            if (error) throw error
            alert(`¡Entrenamiento completado! 💪\n${completedExercises.size}/${exercises.length} ejercicios\n${durationMinutes} minutos`)
            setCompletedExercises(new Set())
            setWorkoutStartTime(null)
        } catch (error) {
            console.error('Error saving workout:', error)
            alert('Error al guardar el entrenamiento')
        }
    }

    if (loading) return <div className="flex items-center justify-center h-64 text-text-secondary">Cargando rutina...</div>

    if (!routine) return (
        <div className="flex flex-col items-center justify-center h-64 text-center">
            <span className="text-6xl mb-4">🏋️</span>
            <h3 className="text-xl font-garamond font-bold text-text-primary mb-2">No tienes una rutina activa</h3>
            <p className="text-text-secondary">Pronto podrás crear rutinas personalizadas</p>
        </div>
    )

    const completionPercentage = exercises.length > 0
        ? Math.round((completedExercises.size / exercises.length) * 100)
        : 0

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
            {/* Left Column: Dashboard Stats & Controls */}
            <div className="w-full lg:w-1/3 flex flex-col gap-6">

                {/* Hero Card */}
                <div className="bg-gradient-to-br from-surface-primary to-surface-secondary border border-border-primary rounded-2xl p-6 shadow-card relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50 pointer-events-none" />

                    <div className="relative z-10">
                        <span className="inline-block px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold mb-3 uppercase tracking-wider">
                            Rutina Actual
                        </span>
                        <h2 className="text-3xl font-garamond font-bold text-text-primary mb-2 leading-tight">
                            {routine.name}
                        </h2>
                        <p className="text-text-secondary text-sm mb-6 line-clamp-2">{routine.description}</p>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-background/50 rounded-xl p-3 border border-white/5">
                                <div className="text-text-secondary text-xs uppercase tracking-wider">Duración</div>
                                <div className="text-xl font-bold text-text-primary">{routine.total_duration_minutes} min</div>
                            </div>
                            <div className="bg-background/50 rounded-xl p-3 border border-white/5">
                                <div className="text-text-secondary text-xs uppercase tracking-wider">Frecuencia</div>
                                <div className="text-xl font-bold text-text-primary">{routine.days_per_week}x / sem</div>
                            </div>
                        </div>

                        {!workoutStartTime ? (
                            <button
                                onClick={startWorkout}
                                className="w-full py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                            >
                                <span>🚀</span> Iniciar Entrenamiento
                            </button>
                        ) : (
                            <div className="space-y-3">
                                <div className="flex items-center justify-between bg-surface-hover rounded-lg p-3 border border-primary/30">
                                    <span className="text-text-secondary text-sm">Tiempo Transcurrido</span>
                                    <span className="text-2xl font-mono font-bold text-primary animate-pulse">
                                        {formatTime(elapsedTime)}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={finishWorkout}
                                        disabled={completedExercises.size === 0}
                                        className="py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg font-bold transition-all"
                                    >
                                        Terminar
                                    </button>
                                    <button
                                        onClick={() => { setWorkoutStartTime(null); setCompletedExercises(new Set()) }}
                                        className="py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg font-bold transition-all border border-red-500/20"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Live Stats (Mockup Data for Visuals) */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-surface border border-border rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
                        <div className="absolute top-2 right-2 text-xs text-text-secondary">🔥 KCAL</div>
                        <div className="text-3xl font-bold text-orange-400 mt-2">
                            {workoutStartTime ? Math.floor(elapsedTime * 0.15) : 0}
                        </div>
                        <div className="text-xs text-text-secondary">Quemadas</div>
                    </div>
                    <div className="bg-surface border border-border rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
                        <div className="absolute top-2 right-2 text-xs text-text-secondary">💓 BPM</div>
                        <div className="text-3xl font-bold text-red-400 mt-2">
                            {workoutStartTime ? '124' : '--'}
                        </div>
                        <div className="text-xs text-text-secondary">Ritmo Cardíaco</div>
                    </div>
                </div>
            </div>

            {/* Right Column: Scrollable Exercise List */}
            <div className="flex-1 bg-surface/30 border border-border-primary rounded-2xl overflow-hidden flex flex-col">
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-surface/50 backdrop-blur-md sticky top-0 z-10">
                    <h3 className="font-garamond font-bold text-lg text-text-primary">
                        Plan de Entrenamiento
                    </h3>
                    <div className="text-sm font-mono text-primary">
                        {completedExercises.size} / {exercises.length} Completados
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-surface-hover scrollbar-track-transparent">
                    {exercises.map((routineExercise, index) => (
                        <ExerciseItem
                            key={routineExercise.id}
                            exercise={routineExercise.exercises}
                            routineExercise={routineExercise}
                            index={index + 1}
                            isCompleted={completedExercises.has(routineExercise.exercise_id)}
                            onToggleComplete={() => toggleExerciseComplete(routineExercise.exercise_id)}
                            workoutActive={!!workoutStartTime}
                        />
                    ))}
                </div>

                {/* Progress Bar Footer */}
                {workoutStartTime && (
                    <div className="p-4 bg-surface border-t border-white/5">
                        <div className="w-full bg-surface-hover rounded-full h-1.5 overflow-hidden">
                            <motion.div
                                className="bg-primary h-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${completionPercentage}%` }}
                                transition={{ duration: 0.5 }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ExerciseTab
