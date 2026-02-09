import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, Video, Check } from 'lucide-react'

function ExerciseItem({ exercise, routineExercise, index, isCompleted, onToggleComplete, workoutActive }) {
    const [isExpanded, setIsExpanded] = useState(false)

    // Extraer ID del video de YouTube
    const getYoutubeVideoId = (url) => {
        if (!url) return null
        const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)
        return match ? match[1] : null
    }

    const videoId = getYoutubeVideoId(exercise.video_url)

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`
                group relative overflow-hidden rounded-xl border transition-all duration-300
                ${isCompleted
                    ? 'bg-green-500/5 border-green-500/20'
                    : 'bg-surface border-white/5 hover:border-primary/30 hover:bg-surface-hover'
                }
            `}
        >
            <div className="p-4 flex items-center gap-4">
                {/* Left Action / Number */}
                {workoutActive ? (
                    <button
                        onClick={(e) => { e.stopPropagation(); onToggleComplete() }}
                        className={`
                            flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300
                            ${isCompleted
                                ? 'bg-green-500 border-green-500 text-black scale-110 shadow-[0_0_10px_rgba(34,197,94,0.4)]'
                                : 'border-white/10 hover:border-primary group-hover:scale-105'
                            }
                        `}
                    >
                        {isCompleted ? <Check className="w-5 h-5" /> : <span className="text-white/30 text-sm font-bold">{index}</span>}
                    </button>
                ) : (
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-surface-hover flex items-center justify-center border border-white/5 text-text-secondary font-bold font-mono">
                        {index}
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0" onClick={() => setIsExpanded(!isExpanded)}>
                    <div className="flex justify-between items-start">
                        <h4 className={`font-semibold text-lg truncate transition-colors ${isCompleted ? 'text-green-400 line-through decoration-green-500/50' : 'text-text-primary group-hover:text-primary'}`}>
                            {exercise.name}
                        </h4>
                        <button className="text-text-secondary hover:text-primary transition-colors">
                            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                        {routineExercise.sets && (
                            <Badge label={`${routineExercise.sets} Sets`} color="blue" />
                        )}
                        {routineExercise.reps && (
                            <Badge label={`${routineExercise.reps} Reps`} color="purple" />
                        )}
                        {routineExercise.duration_seconds && (
                            <Badge label={`${routineExercise.duration_seconds}s`} color="orange" />
                        )}
                    </div>
                </div>
            </div>

            {/* Expanded Content (Video & Notes) */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/5 bg-black/20"
                    >
                        <div className="p-4 space-y-4">
                            <p className="text-text-secondary text-sm leading-relaxed">
                                {exercise.description}
                            </p>

                            {routineExercise.notes && (
                                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 text-sm text-yellow-200/80 italic flex gap-2">
                                    <span>💡</span> {routineExercise.notes}
                                </div>
                            )}

                            {videoId && (
                                <div className="rounded-lg overflow-hidden border border-white/10 shadow-lg relative pt-[56.25%] bg-black">
                                    <iframe
                                        className="absolute top-0 left-0 w-full h-full"
                                        src={`https://www.youtube.com/embed/${videoId}`}
                                        title={exercise.name}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

function Badge({ label, color }) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
        purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
        orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    }
    return (
        <span className={`px-2 py-0.5 rounded text-xs font-medium border ${colors[color] || colors.blue}`}>
            {label}
        </span>
    )
}

export default ExerciseItem
