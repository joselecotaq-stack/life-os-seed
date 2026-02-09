import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    BookOpen, Sun, Moon, Heart, Target, Clock,
    Play, Pause, RotateCcw, Check, Plus
} from 'lucide-react'
import { useJournal } from '../../lib/usePersistence'

export default function JournalingPractice() {
    const { entries, saveEntry, isLoading } = useJournal()
    const [activeSection, setActiveSection] = useState('morning')
    const [journalEntries, setJournalEntries] = useState({
        morning: ['', '', ''],
        gratitude: ['', '', ''],
        eveningReflection: '',
        stoicReview: { good: '', improve: '', obstacle: '' }
    })
    const [meditationTime, setMeditationTime] = useState(0)
    const [isMeditating, setIsMeditating] = useState(false)
    const [streak, setStreak] = useState(7)

    useEffect(() => {
        // Check if we have entries for today and populate state
        const today = new Date().toDateString()
        const todaysEntries = entries.filter(e => new Date(e.created_at).toDateString() === today)

        if (todaysEntries.length > 0) {
            const newEntries = { ...journalEntries }

            const morningEntry = todaysEntries.find(e => e.entry_type === 'morning')
            if (morningEntry) {
                try {
                    newEntries.morning = JSON.parse(morningEntry.content)
                } catch (e) { console.error('Error parsing morning entry', e) }
            }

            const gratitudeEntry = todaysEntries.find(e => e.entry_type === 'gratitude')
            if (gratitudeEntry) {
                try {
                    newEntries.gratitude = JSON.parse(gratitudeEntry.content)
                } catch (e) { console.error('Error parsing gratitude entry', e) }
            }

            const eveningEntry = todaysEntries.find(e => e.entry_type === 'evening')
            if (eveningEntry) {
                try {
                    newEntries.stoicReview = JSON.parse(eveningEntry.content)
                } catch (e) { console.error('Error parsing evening entry', e) }
            }

            setJournalEntries(newEntries)
        }
    }, [entries])

    const sections = [
        { id: 'morning', label: 'Mañana', icon: Sun, color: 'bg-yellow-500' },
        { id: 'gratitude', label: 'Gratitud', icon: Heart, color: 'bg-pink-500' },
        { id: 'meditation', label: 'Meditación', icon: Target, color: 'bg-blue-500' },
        { id: 'evening', label: 'Noche', icon: Moon, color: 'bg-purple-500' }
    ]

    const morningPrompts = [
        "¿Cuál es mi intención principal para hoy?",
        "¿Qué me haría sentir orgulloso al final del día?",
        "¿Qué obstáculos podría encontrar y cómo los enfrentaré?"
    ]

    const eveningPrompts = [
        "¿Qué fue lo mejor del día?",
        "¿Qué podría haber hecho mejor?",
        "¿Qué aprendí hoy?"
    ]

    const startMeditation = () => {
        setIsMeditating(true)
    }

    const stopMeditation = () => {
        setIsMeditating(false)
    }

    const resetMeditation = () => {
        setMeditationTime(0)
        setIsMeditating(false)
    }

    // Timer effect would go here in real implementation
    React.useEffect(() => {
        let interval
        if (isMeditating) {
            interval = setInterval(() => {
                setMeditationTime(prev => prev + 1)
            }, 1000)
        }
        return () => clearInterval(interval)
    }, [isMeditating])

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    const updateGratitude = (index, value) => {
        const newGratitude = [...journalEntries.gratitude]
        newGratitude[index] = value
        setJournalEntries({ ...journalEntries, gratitude: newGratitude })
    }

    const updateMorning = (index, value) => {
        const newMorning = [...journalEntries.morning]
        newMorning[index] = value
        setJournalEntries({ ...journalEntries, morning: newMorning })
    }

    const handleSaveMorning = async () => {
        await saveEntry({
            entryType: 'morning',
            content: JSON.stringify(journalEntries.morning),
            title: 'Reflexión Matutina'
        })
        alert('Reflexión matutina guardada')
    }

    const handleSaveGratitude = async () => {
        await saveEntry({
            entryType: 'gratitude',
            content: JSON.stringify(journalEntries.gratitude),
            title: 'Diario de Gratitud'
        })
        alert('Gratitud guardada')
    }

    const handleSaveEvening = async () => {
        await saveEntry({
            entryType: 'evening',
            content: JSON.stringify(journalEntries.stoicReview),
            title: 'Revisión Nocturna'
        })
        alert('Revisión nocturna guardada')
    }

    return (
        <div className="space-y-6">
            {/* Streak Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-orange-500/20 to-yellow-500/20 rounded-xl p-4 border border-orange-500/30 flex items-center justify-between"
            >
                <div className="flex items-center gap-3">
                    <span className="text-3xl">🔥</span>
                    <div>
                        <p className="font-bold text-text-primary">{streak} días de racha</p>
                        <p className="text-sm text-text-secondary">¡Sigue así, guerrero!</p>
                    </div>
                </div>
                <div className="flex gap-1">
                    {[...Array(7)].map((_, i) => (
                        <div
                            key={i}
                            className={`w-3 h-3 rounded-full ${i < streak ? 'bg-orange-500' : 'bg-gray-600'}`}
                        />
                    ))}
                </div>
            </motion.div>

            {/* Section Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {sections.map(section => (
                    <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl transition whitespace-nowrap ${activeSection === section.id
                            ? `${section.color} text-white`
                            : 'bg-surface text-text-secondary hover:bg-surface-hover'
                            }`}
                    >
                        <section.icon size={18} />
                        <span className="font-medium">{section.label}</span>
                    </button>
                ))}
            </div>

            {/* Morning Section */}
            {activeSection === 'morning' && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-surface rounded-xl p-6 shadow-card border border-border space-y-6"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                            <Sun size={20} className="text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-text-primary">Reflexión Matutina</h3>
                            <p className="text-sm text-text-secondary">Prepara tu día con intención</p>
                        </div>
                    </div>

                    {morningPrompts.map((prompt, i) => (
                        <div key={i} className="space-y-2">
                            <label className="text-sm text-text-primary font-medium">{prompt}</label>
                            <textarea
                                value={journalEntries.morning[i]}
                                onChange={(e) => updateMorning(i, e.target.value)}
                                placeholder="Escribe tu respuesta..."
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-yellow-500 outline-none"
                                rows={2}
                            />
                        </div>
                    ))}

                    <button
                        onClick={handleSaveMorning}
                        className="w-full py-3 bg-yellow-500 text-white rounded-xl font-medium hover:opacity-90 transition flex items-center justify-center gap-2"
                    >
                        <Check size={18} />
                        Guardar Reflexión
                    </button>
                </motion.div>
            )}

            {/* Gratitude Section */}
            {activeSection === 'gratitude' && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-surface rounded-xl p-6 shadow-card border border-border space-y-6"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center">
                            <Heart size={20} className="text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-text-primary">Diario de Gratitud</h3>
                            <p className="text-sm text-text-secondary">3 cosas por las que estás agradecido hoy</p>
                        </div>
                    </div>

                    {[1, 2, 3].map((num, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <span className="text-2xl">🙏</span>
                            <input
                                type="text"
                                value={journalEntries.gratitude[i]}
                                onChange={(e) => updateGratitude(i, e.target.value)}
                                placeholder={`Gratitud ${num}...`}
                                className="flex-1 p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-pink-500 outline-none"
                            />
                        </div>
                    ))}

                    <div className="bg-pink-500/10 p-4 rounded-xl border border-pink-500/20">
                        <p className="text-sm text-pink-300 italic">
                            "La gratitud convierte lo que tenemos en suficiente." — Melody Beattie
                        </p>
                    </div>

                    <button
                        onClick={handleSaveGratitude}
                        className="w-full py-3 bg-pink-500 text-white rounded-xl font-medium hover:opacity-90 transition flex items-center justify-center gap-2"
                    >
                        <Check size={18} />
                        Guardar Gratitud
                    </button>
                </motion.div>
            )}

            {/* Meditation Section */}
            {activeSection === 'meditation' && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-surface rounded-xl p-6 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                            <Target size={20} className="text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-text-primary">Meditación</h3>
                            <p className="text-sm text-text-secondary">Encuentra tu centro</p>
                        </div>
                    </div>

                    <div className="flex flex-col items-center py-8">
                        <div className={`w-48 h-48 rounded-full flex items-center justify-center mb-8 ${isMeditating
                            ? 'bg-gradient-to-br from-blue-500 to-purple-600 animate-pulse'
                            : 'bg-gradient-to-br from-blue-500/20 to-purple-600/20'
                            }`}>
                            <span className="text-5xl font-mono text-white">
                                {formatTime(meditationTime)}
                            </span>
                        </div>

                        <div className="flex gap-4">
                            {!isMeditating ? (
                                <button
                                    onClick={startMeditation}
                                    className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-xl font-medium hover:opacity-90 transition"
                                >
                                    <Play size={20} />
                                    Comenzar
                                </button>
                            ) : (
                                <button
                                    onClick={stopMeditation}
                                    className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-xl font-medium hover:opacity-90 transition"
                                >
                                    <Pause size={20} />
                                    Pausar
                                </button>
                            )}
                            <button
                                onClick={resetMeditation}
                                className="flex items-center gap-2 px-4 py-3 bg-surface-hover text-text-primary rounded-xl hover:bg-border transition"
                            >
                                <RotateCcw size={18} />
                            </button>
                        </div>

                        <p className="text-text-secondary text-sm mt-6 text-center max-w-md">
                            Siéntate cómodamente, cierra los ojos, y observa tu respiración.
                            No controles, solo observa.
                        </p>
                    </div>
                </motion.div>
            )}

            {/* Evening Section */}
            {activeSection === 'evening' && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-surface rounded-xl p-6 shadow-card border border-border space-y-6"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                            <Moon size={20} className="text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-text-primary">Revisión Estoica Nocturna</h3>
                            <p className="text-sm text-text-secondary">¿Cómo viviste hoy?</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-green-400 font-medium mb-2">
                                ✅ ¿Qué hice bien hoy?
                            </label>
                            <textarea
                                value={journalEntries.stoicReview.good}
                                onChange={(e) => setJournalEntries({
                                    ...journalEntries,
                                    stoicReview: { ...journalEntries.stoicReview, good: e.target.value }
                                })}
                                placeholder="Logros, buenos hábitos, decisiones correctas..."
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-green-500 outline-none"
                                rows={2}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-yellow-400 font-medium mb-2">
                                🔄 ¿Qué podría mejorar?
                            </label>
                            <textarea
                                value={journalEntries.stoicReview.improve}
                                onChange={(e) => setJournalEntries({
                                    ...journalEntries,
                                    stoicReview: { ...journalEntries.stoicReview, improve: e.target.value }
                                })}
                                placeholder="Áreas de mejora, errores cometidos..."
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-yellow-500 outline-none"
                                rows={2}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-blue-400 font-medium mb-2">
                                🛡️ ¿Qué obstáculo enfrenté y cómo respondí?
                            </label>
                            <textarea
                                value={journalEntries.stoicReview.obstacle}
                                onChange={(e) => setJournalEntries({
                                    ...journalEntries,
                                    stoicReview: { ...journalEntries.stoicReview, obstacle: e.target.value }
                                })}
                                placeholder="Desafíos del día y tu respuesta..."
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                                rows={2}
                            />
                        </div>
                    </div>

                    <div className="bg-purple-500/10 p-4 rounded-xl border border-purple-500/20">
                        <p className="text-sm text-purple-300 italic">
                            "Cada noche antes de dormir, repasa tus acciones del día. ¿Qué hiciste mal? ¿Qué dejaste sin hacer? Examínate a ti mismo." — Séneca
                        </p>
                    </div>

                    <button
                        onClick={handleSaveEvening}
                        className="w-full py-3 bg-purple-500 text-white rounded-xl font-medium hover:opacity-90 transition flex items-center justify-center gap-2"
                    >
                        <Check size={18} />
                        Completar Día
                    </button>
                </motion.div>
            )}
        </div>
    )
}
