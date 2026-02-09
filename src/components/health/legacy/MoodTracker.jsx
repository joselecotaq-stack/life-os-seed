import React, { useEffect, useState } from 'react'
import HealthCard from './HealthCard'
import { Smile, Loader2, Save, X, Plus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ResponsiveContainer, XAxis, YAxis, Tooltip, ScatterChart, Scatter, Cell } from 'recharts'
import { COLORS, MOOD_COLORS } from '../../styles/theme'
import { FormSlider, ChipInput, FormTextarea } from '../ui/FormElements'
import { LogItem, ConfirmDeleteModal } from '../ui/LogItem'
import MoodHeatmapMini from './mini-visuals/MoodHeatmapMini'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

const userId = '33cd079b-fec6-451a-af8d-a82dd060832c'

const MOODS = [
    { label: 'Felicidad', emoji: '😊', key: 'felicidad', color: MOOD_COLORS.felicidad },
    { label: 'Tristeza', emoji: '😢', key: 'tristeza', color: MOOD_COLORS.tristeza },
    { label: 'Enojo', emoji: '😡', key: 'enojo', color: MOOD_COLORS.enojo },
    { label: 'Calma', emoji: '😌', key: 'calma', color: MOOD_COLORS.calma },
    { label: 'Ansiedad', emoji: '😰', key: 'ansiedad', color: MOOD_COLORS.ansiedad },
    { label: 'Productividad', emoji: '💎', key: 'productividad', color: MOOD_COLORS.productividad },
    { label: 'Amor', emoji: '💗', key: 'amor', color: MOOD_COLORS.amor },
    { label: 'Aburrimiento', emoji: '😐', key: 'aburrimiento', color: MOOD_COLORS.aburrimiento },
    { label: 'Entusiasmo', emoji: '🎇', key: 'entusiasmo', color: MOOD_COLORS.entusiasmo },
]

export default function MoodTracker() {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)
    const [lastLog, setLastLog] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [formLoading, setFormLoading] = useState(false)
    const [toast, setToast] = useState(null)
    const [editingLog, setEditingLog] = useState(null)
    const [deleteId, setDeleteId] = useState(null)

    // Form State
    const [formData, setFormData] = useState({
        mood: '',
        intensity: 5,
        tags: [],
        notes: ''
    })

    useEffect(() => {
        fetchLogs()
    }, [])

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000)
            return () => clearTimeout(timer)
        }
    }, [toast])

    const fetchLogs = async () => {
        try {
            console.log('Fetching Mood Logs...')
            const { data, error } = await supabase
                .from('mood_logs')
                .select('*')
                .eq('user_id', userId)
                .order('log_date', { ascending: false })
                .order('log_time', { ascending: false })
                .limit(30)

            if (error) {
                console.error('Error fetching mood logs:', error)
                return [] // prevent crash
            }

            console.log('Mood Logs fetched:', data?.length || 0)
            setLogs(data || [])
            if (data && data.length > 0) {
                setLastLog(data[0])
            }
        } catch (err) {
            console.error('CRITICAL: Error fetching mood:', err)
            setLogs([])
        } finally {
            setLoading(false)
        }
    }

    const resetForm = () => {
        setFormData({ mood: '', intensity: 5, tags: [], notes: '' })
        setEditingLog(null)
        setShowForm(false)
    }

    const handleEdit = (log) => {
        setEditingLog(log)
        setFormData({
            mood: log.mood,
            intensity: log.intensity,
            tags: log.trigger_tags || [],
            notes: log.notes || ''
        })
        setShowForm(true)
    }

    const handleDelete = async () => {
        if (!deleteId) return

        try {
            const { error } = await supabase
                .from('mood_logs')
                .delete()
                .eq('id', deleteId)

            if (error) throw error

            setToast({ type: 'success', message: '✓ Registro eliminado' })
            fetchLogs()
        } catch (err) {
            console.error('Error deleting mood:', err)
            setToast({ type: 'error', message: `Error: ${err.message}` })
        } finally {
            setDeleteId(null)
        }
    }

    const handleSave = async () => {
        if (!formData.mood) {
            setToast({ type: 'error', message: 'Selecciona una emoción' })
            return
        }

        setFormLoading(true)
        try {
            const now = new Date()

            const payload = {
                user_id: userId,
                mood: formData.mood,
                intensity: formData.intensity,
                trigger_tags: formData.tags || [], // Ensure it uses state
                notes: formData.notes
            }

            let error;

            if (editingLog) {
                // Update
                const { error: err } = await supabase
                    .from('mood_logs')
                    .update(payload)
                    .eq('id', editingLog.id)
                error = err
            } else {
                // Insert
                const { error: err } = await supabase.from('mood_logs').insert({
                    ...payload,
                    log_date: format(now, 'yyyy-MM-dd'),
                    log_time: format(now, 'HH:mm:ss'),
                })
                error = err
            }

            if (error) throw error

            setToast({ type: 'success', message: editingLog ? '✓ Registro actualizado' : '✓ Registro guardado' })
            resetForm()
            fetchLogs()
        } catch (err) {
            console.error('Error saving mood:', err)
            setToast({ type: 'error', message: `Error: ${err.message}` })
        } finally {
            setFormLoading(false)
        }
    }

    // Generate Scatter Data for Heatmap feeling
    const processHeatmapData = () => {
        return logs.map(log => {
            const date = new Date(log.log_date + 'T' + log.log_time)
            return {
                x: log.log_date,
                y: date.getHours(), // 0-23
                z: 1, // Size
                mood: log.mood,
                intensity: log.intensity,
                color: MOOD_COLORS[log.mood] || COLORS.textSecondary
            }
        })
    }

    const compactContent = (
        <div className="h-full w-full">
            <MoodHeatmapMini logs={logs} />
        </div>
    )

    const expandedContent = (
        <div className="space-y-8 relative">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={clsx(
                            "absolute top-0 left-0 right-0 z-50 p-3 rounded-lg text-center text-sm font-bold shadow-lg",
                            toast.type === 'error' ? "bg-error text-white" : "bg-success text-surface"
                        )}
                    >
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>

            <ConfirmDeleteModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={handleDelete}
            />

            {/* Inline Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden mb-6"
                    >
                        <div className="bg-surface border border-border rounded-xl p-5 space-y-5 shadow-inner scroll-mt-20" id="mood-form">
                            <div className="flex justify-between items-center border-b border-border pb-3">
                                <h3 className="text-sm font-inter font-medium uppercase tracking-widest text-text-primary">
                                    {editingLog ? 'Editar Registro' : 'Registrar Hoy'}
                                </h3>
                                <button onClick={resetForm} className="text-text-secondary hover:text-text-primary">
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Mood Selection */}
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                                {MOODS.map((m) => (
                                    <button
                                        key={m.key}
                                        onClick={() => setFormData({ ...formData, mood: m.key })}
                                        className={clsx(
                                            "flex flex-col items-center p-3 rounded-lg border transition-all",
                                            formData.mood === m.key
                                                ? "bg-surface-hover border-primary shadow-md scale-105"
                                                : "bg-background border-border hover:border-text-secondary hover:bg-surface-hover/50"
                                        )}
                                    >
                                        <span className="text-2xl mb-1">{m.emoji}</span>
                                        <span className="text-[10px] uppercase font-bold text-text-secondary">{m.label}</span>
                                    </button>
                                ))}
                            </div>

                            <FormSlider
                                label="Intensidad"
                                value={formData.intensity}
                                min={1}
                                max={10}
                                onChange={(v) => setFormData({ ...formData, intensity: v })}
                            />

                            <ChipInput
                                label="Detonantes"
                                tags={formData.tags}
                                onAddTag={(t) => setFormData(prev => ({ ...prev, tags: [...prev.tags, t] }))}
                                onRemoveTag={(t) => setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== t) }))}
                                placeholder="Escribe y presiona Enter..."
                            />

                            <FormTextarea
                                label="Notas (Opcional)"
                                rows={2}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value.slice(0, 200) })}
                                placeholder="Algo que resaltar..."
                            />
                            <div className="text-right text-xs text-text-secondary">{formData.notes.length}/200</div>

                            <button
                                onClick={handleSave}
                                disabled={formLoading}
                                className="w-full py-3 rounded-lg bg-primary text-background font-bold hover:bg-primary/90 transition-colors flex justify-center items-center gap-2"
                            >
                                {formLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
                                {formLoading ? 'Guardando...' : (editingLog ? 'Actualizar' : 'Guardar Registro')}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chart Section */}
            <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
                <h3 className="text-text-primary font-garamond text-xl mb-4">Mapa de Emociones (Últimos 30 días)</h3>
                <div className="h-[300px] w-full">
                    {logs.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <XAxis
                                    dataKey="x"
                                    type="category"
                                    tickFormatter={(val) => format(new Date(val), 'dd MMM', { locale: es })}
                                    stroke={COLORS.textSecondary}
                                    tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                                />
                                <YAxis
                                    dataKey="y"
                                    type="number"
                                    domain={[0, 24]}
                                    unit="h"
                                    stroke={COLORS.textSecondary}
                                    tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: '8px' }}
                                    cursor={{ strokeDasharray: '3 3' }}
                                    formatter={(value, name, props) => {
                                        if (name === 'x') return format(new Date(value), 'PPP', { locale: es })
                                        if (name === 'y') return `${value}:00`
                                        return value
                                    }}
                                />
                                <Scatter name="Moods" data={processHeatmapData()}>
                                    {processHeatmapData().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-full items-center justify-center text-text-secondary text-sm italic">
                            No hay suficientes datos para mostrar el mapa.
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="Dominante" value={getDominantMood(logs)} sub="Últimos 30 días" />
                <StatCard label="Promedio Intensidad" value={getAvgIntensity(logs)} sub="/ 10" />
                <StatCard label="Total Registros" value={logs.length} sub="entradas" />
            </div>

            {/* List */}
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <h3 className="text-text-primary font-garamond text-xl">Historial Reciente</h3>
                    {!showForm && (
                        <button
                            onClick={() => { setEditingLog(null); setShowForm(true); }}
                            className="p-2 rounded-full bg-surface hover:bg-surface-hover text-primary transition-colors"
                        >
                            <Plus size={20} />
                        </button>
                    )}
                </div>

                {logs.map(log => (
                    <LogItem
                        key={log.id}
                        date={`${log.log_date}T${log.log_time}`}
                        onEdit={() => handleEdit(log)}
                        onDelete={() => setDeleteId(log.id)}
                        summary={
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-text-primary capitalize font-inter">{log.mood}</span>
                                <span className="text-text-secondary text-sm font-normal">• {log.intensity}/10</span>
                                {log.notes && <span className="text-xs text-text-secondary italic truncate max-w-[150px] hidden sm:block">- {log.notes}</span>}
                            </div>
                        }
                        icon={() => <span className="text-2xl">{getMoodEmoji(log.mood)}</span>}
                        details={
                            <div className="grid gap-2">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-xs text-text-secondary uppercase tracking-wider block mb-1">Emoción</span>
                                        <p className="text-text-primary font-medium">{log.mood} {getMoodEmoji(log.mood)}</p>
                                    </div>
                                    <div>
                                        <span className="text-xs text-text-secondary uppercase tracking-wider block mb-1">Intensidad</span>
                                        <p className="text-text-primary font-medium">{log.intensity}/10</p>
                                    </div>
                                </div>

                                {log.trigger_tags && log.trigger_tags.length > 0 && (
                                    <div>
                                        <span className="text-xs text-text-secondary uppercase tracking-wider block mb-1">Detonantes</span>
                                        <div className="flex flex-wrap gap-1">
                                            {log.trigger_tags.map(t => (
                                                <span key={t} className="text-xs bg-surface px-2 py-0.5 rounded text-text-secondary border border-border">{t}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {log.notes && (
                                    <div>
                                        <span className="text-xs text-text-secondary uppercase tracking-wider block mb-1">Notas</span>
                                        <p className="text-text-primary text-sm italic">"{log.notes}"</p>
                                    </div>
                                )}

                                <div className="text-xs text-text-secondary font-mono mt-2 pt-2 border-t border-border/50">
                                    Registro: {format(new Date(`${log.log_date}T${log.log_time}`), 'PPP p', { locale: es })}
                                </div>
                            </div>
                        }
                    />
                ))}
            </div>
        </div>
    )

    return (
        <HealthCard
            title="Mood"
            icon={Smile}
            color={MOOD_COLORS['felicidad']} // Default color
            compactContent={compactContent}
            onSave={() => {
                if (showForm) resetForm()
                else setShowForm(true)
            }}
        >
            {expandedContent}
        </HealthCard>
    )
}

function StatCard({ label, value, sub }) {
    return (
        <div className="bg-surface p-4 rounded-xl border border-border shadow-sm">
            <p className="text-text-secondary text-xs uppercase tracking-wider mb-1 font-inter">{label}</p>
            <p className="text-2xl font-bold font-inter text-text-primary">{value} <span className="text-sm font-normal text-text-secondary">{sub}</span></p>
        </div>
    )
}

function getMoodEmoji(mood) {
    const map = {
        'felicidad': '😄', 'tristeza': '😢', 'enojo': '😡',
        'calma': '😌', 'ansiedad': '😰', 'productividad': '💎',
        'amor': '💗', 'aburrimiento': '😐', 'entusiasmo': '🎇'
    }
    return map[mood] || '😐'
}

function getDominantMood(logs) {
    if (!logs.length) return '-'
    const counts = {}
    logs.forEach(l => counts[l.mood] = (counts[l.mood] || 0) + 1)
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
}

function getAvgIntensity(logs) {
    if (!logs.length) return 0
    const sum = logs.reduce((acc, curr) => acc + curr.intensity, 0)
    return (sum / logs.length).toFixed(1)
}
