import React, { useEffect, useState } from 'react'
import HealthCard from './HealthCard'
import { Activity, Save, Loader2, X, Plus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { COLORS } from '../../styles/theme'
import { FormSlider, ChipInput, FormTextarea, FormSelect } from '../ui/FormElements'
import { LogItem, ConfirmDeleteModal } from '../ui/LogItem'
import StressGaugeMini from './mini-visuals/StressGaugeMini'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

const userId = '33cd079b-fec6-451a-af8d-a82dd060832c'

export default function StressTracker() {
    const [logs, setLogs] = useState([])
    const [lastLog, setLastLog] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [formLoading, setFormLoading] = useState(false)
    const [toast, setToast] = useState(null)
    const [tasks, setTasks] = useState([])
    const [editingLog, setEditingLog] = useState(null)
    const [deleteId, setDeleteId] = useState(null)

    // Form State
    const [formData, setFormData] = useState({
        level: 3,
        tags: [],
        relatedTask: '',
        notes: ''
    })

    useEffect(() => {
        fetchLogs()
        fetchTasks()
    }, [])

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000)
            return () => clearTimeout(timer)
        }
    }, [toast])

    const fetchLogs = async () => {
        try {
            console.log('Fetching Stress Logs...')
            const { data, error } = await supabase
                .from('stress_logs')
                .select('*')
                .eq('user_id', userId)
                .order('log_date', { ascending: false })
                .order('log_time', { ascending: false })
                .limit(30)

            if (error) {
                console.error('Error fetching stress logs:', error)
                throw error
            }

            console.log('Stress Logs fetched:', data?.length || 0)
            if (data) {
                setLogs(data)
                if (data.length > 0) {
                    setLastLog(data[0])
                }
            }
        } catch (err) {
            console.error('CRITICAL: Unexpected error in StressTracker:', err)
            setLogs([]) // Fallback
        }
    }

    const fetchTasks = async () => {
        try {
            const { data } = await supabase.from('tasks').select('id, title').eq('user_id', userId).limit(50)
            setTasks(data || [])
        } catch (err) {
            console.error("Error fetching tasks for dropdown", err)
        }
    }

    const resetForm = () => {
        setFormData({ level: 3, tags: [], relatedTask: '', notes: '' })
        setEditingLog(null)
        setShowForm(false)
    }

    const handleEdit = (log) => {
        setEditingLog(log)
        setFormData({
            level: log.level,
            tags: log.trigger_tags || [],
            relatedTask: log.related_task_id || '',
            notes: log.notes || ''
        })
        setShowForm(true)
    }

    const handleDelete = async () => {
        if (!deleteId) return

        try {
            const { error } = await supabase
                .from('stress_logs')
                .delete()
                .eq('id', deleteId)

            if (error) throw error

            setToast({ type: 'success', message: '✓ Registro eliminado' })
            fetchLogs()
        } catch (err) {
            console.error(err)
            setToast({ type: 'error', message: `Error: ${err.message}` })
        } finally {
            setDeleteId(null)
        }
    }

    const handleSave = async () => {
        // Validaciones Previas
        if (formData.level < 1 || formData.level > 10) {
            console.error('Nivel inválido:', formData.level)
            setToast({ type: 'error', message: 'El nivel debe ser entre 1 y 10' })
            return
        }

        setFormLoading(true)
        try {
            const now = new Date()

            // Ensure trigger_tags is array
            const cleanTags = Array.isArray(formData.tags) ? formData.tags : []

            const payload = {
                user_id: userId,
                level: formData.level,
                trigger_tags: cleanTags,
                related_task_id: formData.relatedTask || null, // Convert empty string to null for UUID
                notes: formData.notes || ''
            }
            console.log('Stress Save - Payload:', payload)

            if (!editingLog) {
                payload.log_date = format(now, 'yyyy-MM-dd')
                payload.log_time = format(now, 'HH:mm:ss')
            }

            let data, error;
            if (editingLog) {
                const res = await supabase
                    .from('stress_logs')
                    .update(payload)
                    .eq('id', editingLog.id)
                    .select()
                data = res.data
                error = res.error
            } else {
                const res = await supabase
                    .from('stress_logs')
                    .insert(payload)
                    .select()
                data = res.data
                error = res.error
            }

            console.log('Respuesta Supabase Stress:', { data, error })

            if (error) throw error

            setToast({ type: 'success', message: editingLog ? '✓ Registro actualizado' : '✓ Nivel de estrés registrado' })
            resetForm()
            fetchLogs()
        } catch (err) {
            console.error('Error saving stress:', err)
            setToast({ type: 'error', message: `Error: ${err.message || err.details || 'Error desconocido'}` })
        } finally {
            setFormLoading(false)
        }
    }

    // Reverse logs for Chart
    const chartData = [...logs].reverse()

    const compactContent = (
        <div className="h-full w-full">
            <StressGaugeMini logs={logs} />
        </div>
    )

    const expandedContent = (
        <div className="space-y-8 relative">
            {/* Toast */}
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

            {/* Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden mb-6"
                    >
                        <div className="bg-surface border border-border rounded-xl p-5 space-y-5 shadow-inner">
                            <div className="flex justify-between items-center border-b border-border pb-3">
                                <h3 className="text-sm font-inter font-medium uppercase tracking-widest text-text-primary">
                                    {editingLog ? 'Editar Registro' : 'Registrar Estrés'}
                                </h3>
                                <button onClick={resetForm} className="text-text-secondary hover:text-text-primary">
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <FormSlider
                                    label="Nivel (1 = Calma, 10 = Pánico)"
                                    value={formData.level}
                                    min={1}
                                    max={10}
                                    onChange={(v) => setFormData({ ...formData, level: v })}
                                    formatValue={(v) => {
                                        if (v <= 3) return `${v} 😌`
                                        if (v <= 7) return `${v} 😐`
                                        return `${v} 😱`
                                    }}
                                />

                                <ChipInput
                                    label="Detonantes"
                                    tags={formData.tags}
                                    onAddTag={(t) => setFormData(prev => ({ ...prev, tags: [...prev.tags, t] }))}
                                    onRemoveTag={(t) => setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== t) }))}
                                    placeholder="Ej: Trabajo, Ruido..."
                                />

                                <FormSelect
                                    label="Tarea relacionada (Opcional)"
                                    value={formData.relatedTask}
                                    onChange={(e) => setFormData({ ...formData, relatedTask: e.target.value })}
                                >
                                    <option value="">Ninguna</option>
                                    {tasks.map(t => (
                                        <option key={t.id} value={t.id}>{t.title}</option>
                                    ))}
                                </FormSelect>

                                <FormTextarea
                                    label="Notas (Opcional)"
                                    rows={2}
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value.slice(0, 200) })}
                                />

                                <button
                                    onClick={handleSave}
                                    disabled={formLoading}
                                    className="w-full py-3 rounded-lg bg-primary text-background font-bold hover:bg-primary/90 transition-colors flex justify-center items-center gap-2"
                                >
                                    {formLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
                                    {formLoading ? 'Guardando...' : (editingLog ? 'Actualizar' : 'Guardar Registro')}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chart Section */}
            <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
                <h3 className="text-text-primary font-garamond text-xl mb-4">Niveles de Estrés (Histórico)</h3>
                <div className="h-[300px] w-full">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
                                <XAxis
                                    dataKey="log_date"
                                    tickFormatter={(val) => format(parseISO(val), 'd MMM', { locale: es })}
                                    stroke={COLORS.textSecondary}
                                    tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                                />
                                <YAxis
                                    domain={[0, 10]}
                                    stroke={COLORS.textSecondary}
                                    tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: '8px', color: COLORS.textPrimary }}
                                    itemStyle={{ color: COLORS.textPrimary }}
                                />
                                <Line type="monotone" dataKey="level" stroke={COLORS.error} strokeWidth={3} dot={{ fill: COLORS.error }} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex h-full items-center justify-center text-text-secondary text-sm italic">
                            No hay suficientes datos para el gráfico.
                        </div>
                    )}
                </div>
            </div>

            {/* List Section */}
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
                {logs.length > 0 ? (
                    logs.map(log => {
                        const taskTitle = tasks.find(t => t.id === log.related_task_id)?.title
                        return (
                            <LogItem
                                key={log.id}
                                date={`${log.log_date}T${log.log_time}`}
                                onEdit={() => handleEdit(log)}
                                onDelete={() => setDeleteId(log.id)}
                                summary={
                                    <div className="flex items-center gap-2">
                                        <span className={clsx("font-semibold font-inter", log.level > 7 ? 'text-error' : 'text-text-primary')}>
                                            Nivel: {log.level}
                                        </span>
                                        {log.level > 7 && <span className="text-lg">😱</span>}
                                        {log.level <= 3 && <span className="text-lg">😌</span>}
                                        {log.level > 3 && log.level <= 7 && <span className="text-lg">😐</span>}
                                    </div>
                                }
                                icon={() => <Activity size={20} />}
                                details={
                                    <div className="grid gap-2 text-sm mt-2">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Nivel</span>
                                                <p className="font-medium text-text-primary">{log.level}/10</p>
                                            </div>
                                            {taskTitle && (
                                                <div>
                                                    <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Tarea Relacionada</span>
                                                    <p className="text-primary font-medium truncate">{taskTitle}</p>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Detonantes</span>
                                            {log.trigger_tags && log.trigger_tags.length > 0 ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {log.trigger_tags.map((tag, i) => (
                                                        <span key={i} className="text-xs bg-surface px-2 py-0.5 rounded text-text-secondary border border-border">{tag}</span>
                                                    ))}
                                                </div>
                                            ) : <span className="text-text-secondary italic text-xs">(Ninguno)</span>}
                                        </div>

                                        {log.notes && (
                                            <div>
                                                <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Notas</span>
                                                <p className="italic text-text-secondary">"{log.notes}"</p>
                                            </div>
                                        )}

                                        <div className="text-xs text-text-secondary font-mono mt-2 pt-2 border-t border-border/50">
                                            Registro: {format(new Date(`${log.log_date}T${log.log_time}`), 'PPP p', { locale: es })}
                                        </div>
                                    </div>
                                }
                            />
                        )
                    })
                ) : (
                    <p className="text-text-secondary text-sm italic">No se encontraron registros en el historial.</p>
                )}
            </div>
        </div>
    )

    return (
        <HealthCard
            title="Estrés"
            icon={Activity}
            color={COLORS.error}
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
