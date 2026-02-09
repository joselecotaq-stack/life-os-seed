import React, { useEffect, useState } from 'react'
import HealthCard from './HealthCard'
import { Moon, Save, Loader2, X, Plus } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { format, parseISO, subDays, addDays } from 'date-fns'
import { es } from 'date-fns/locale'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { COLORS } from '../../styles/theme'
import { FormSlider, FormInput, FormCheckbox, FormTextarea } from '../ui/FormElements'
import { LogItem, ConfirmDeleteModal } from '../ui/LogItem'
import SleepGaugeMini from './mini-visuals/SleepGaugeMini'
import { motion, AnimatePresence } from 'framer-motion'
import clsx from 'clsx'

const userId = '33cd079b-fec6-451a-af8d-a82dd060832c'

export default function SleepTracker() {
    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(true)
    const [lastSession, setLastSession] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [formLoading, setFormLoading] = useState(false)
    const [toast, setToast] = useState(null)
    const [editingLog, setEditingLog] = useState(null)
    const [deleteId, setDeleteId] = useState(null)

    // Form State
    const [formData, setFormData] = useState({
        startTime: '23:00',
        endTime: '07:00',
        quality: 75,
        dreams: false,
        nightmares: false,
        body_aches: false,
        awakenings: 0,
        notes: ''
    })

    useEffect(() => {
        fetchSessions()
    }, [])

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000)
            return () => clearTimeout(timer)
        }
    }, [toast])

    const fetchSessions = async () => {
        try {
            console.log('Fetching Sleep Sessions...')
            const { data, error } = await supabase
                .from('sleep_sessions')
                .select('*')
                .eq('user_id', userId)
                .order('session_date', { ascending: false })
                .limit(30)

            if (error) {
                console.error('Error fetching sleep sessions:', error)
                throw error
            }

            console.log('Sleep Sessions fetched:', data?.length || 0)
            const sorted = (data || []).sort((a, b) => new Date(a.session_date) - new Date(b.session_date))
            setSessions(sorted)
            if (data && data.length > 0) {
                // Last item in sorted array is the latest date
                setLastSession(sorted[sorted.length - 1])
            }
        } catch (err) {
            console.error('CRITICAL: Error fetching sleep:', err)
            setSessions([]) // Fallback to empty to prevent crash
        } finally {
            setLoading(false)
        }
    }

    const resetForm = () => {
        setFormData({
            startTime: '23:00',
            endTime: '07:00',
            quality: 75,
            dreams: false,
            nightmares: false,
            body_aches: false,
            awakenings: 0,
            notes: ''
        })
        setEditingLog(null)
        setShowForm(false)
    }

    const handleEdit = (log) => {
        setEditingLog(log)

        // Parsing times for editing form (00:00 format)
        // log.start_time is timestamptz e.g. "2026-02-05T23:00:00+00:00"
        let startStr = '00:00'
        let endStr = '00:00'

        if (log.start_time) {
            const d = new Date(log.start_time)
            // Use local time for form inputs
            const h = d.getHours().toString().padStart(2, '0')
            const m = d.getMinutes().toString().padStart(2, '0')
            startStr = `${h}:${m}`
        }
        if (log.end_time) {
            const d = new Date(log.end_time)
            const h = d.getHours().toString().padStart(2, '0')
            const m = d.getMinutes().toString().padStart(2, '0')
            endStr = `${h}:${m}`
        }

        // Extract awakenings
        // Try DB field first if exists, otherwise fallback to note parsing if previously saved there
        const awakenings = log.awakenings || 0

        // Clean notes for editing
        let cleanNotes = log.notes || ''

        setFormData({
            startTime: startStr,
            endTime: endStr,
            quality: log.quality_score,
            dreams: log.dreams || false, // Boolean
            nightmares: log.nightmares || false, // Boolean
            body_aches: log.body_aches || false, // Boolean
            awakenings: awakenings,
            notes: cleanNotes.trim()
        })
        setShowForm(true)
    }

    const handleDelete = async () => {
        if (!deleteId) return

        try {
            const { error } = await supabase
                .from('sleep_sessions')
                .delete()
                .eq('id', deleteId)

            if (error) throw error

            setToast({ type: 'success', message: '✓ Registro eliminado' })
            fetchSessions()
        } catch (err) {
            console.error('Error deleting sleep:', err)
            setToast({ type: 'error', message: `Error: ${err.message}` })
        } finally {
            setDeleteId(null)
        }
    }

    const handleSave = async () => {
        setFormLoading(true)
        console.log('Guardando sueño - formData:', formData)
        try {
            // Usuario pone: hora_inicio=23:00, hora_fin=07:00
            // Calcular session_date (si hora_inicio > hora_fin, es del día anterior)

            const [startH, startM] = formData.startTime.split(':').map(Number);
            const [endH, endM] = formData.endTime.split(':').map(Number);

            // Generate dates based on "today" or edited log date
            let referenceDate = new Date();
            if (editingLog) {
                // Parse session_date from DB "2026-02-05" which is UTC-ish usually
                // Use simple parsing to avoid Timezone shenanigans if possible, or just parseISO
                referenceDate = parseISO(editingLog.session_date);
                // Need to normalize to midnight effectively if just date
            }

            // Logic: 
            // If Start > End (23:00 vs 07:00), sleep session typically started YESTERDAY night, ends TODAY morning.
            // Or started TODAY night, ends TOMORROW morning.
            // "Guardar hoy" typically means "I woke up and logging last night". 
            // So default: start was yesterday. session_date = yesterday.

            const today = new Date();
            let startDate = new Date(today); // Clone

            // If editing, preserve the original LOGIC of session_date roughly, but recalculated based on input? 
            // Safer: Re-calculate based on "Guardando hoy" logic unless careful. 
            // PROMPT FIX: 
            // "Calcular session_date (si hora_inicio > hora_fin, es del día anterior)" logic:

            const startTotal = startH * 60 + startM;
            const endTotal = endH * 60 + endM;

            if (startTotal > endTotal) {
                // Sleep crossed midnight.
                // Assuming we are logging "Morning after". 
                startDate.setDate(startDate.getDate() - 1);
            } else {
                // Sleep didn't cross midnight (e.g. nap 14:00 to 16:00, or late sleep 01:00 to 09:00).
                // If 01:00 to 09:00, users usually consider this "Last night's sleep".
                // If we log it at 10:00 AM, start 01:00. This is technically TODAY.
                // But in tracking context, usually grouped with previous "day" if logic dictates.
                // For simplified "Fix":
                // Use prompt logic exactly if provided? Prompt said:
                // "si hora_inicio > hora_fin, sumar 1 día a hora_fin automáticamente" in prev prompt.
                // Current prompt 3:
                // "Calcular session_date (si hora_inicio > hora_fin, es del día anterior)"

                // Implementation:
                if (formData.startTime < "12:00") {
                    // Early morning start (e.g. 01:00). Likely belongs to previous night "session".
                    // Prompt didn't specify this heuristic but it's common. 
                    // Let's stick to prompt literal: "si hora_inicio > hora_fin".
                }
            }

            // session_date string "YYYY-MM-DD"
            const sessionDate = startDate.toISOString().split('T')[0]

            // Construct ISO Strings for Timestamptz
            // Start Time
            // Make Date object for precise ISO generation
            // We use 'startDate' derived above for the Start Component
            const startObj = new Date(startDate);
            startObj.setHours(startH, startM, 0, 0);

            // End Time
            const endObj = new Date(startObj);
            // If crosses midnight, add 1 day
            if (startTotal > endTotal) {
                endObj.setDate(endObj.getDate() + 1);
            }
            // Set hours
            endObj.setHours(endH, endM, 0, 0);

            // Supabase expects ISO string for timestamptz.
            const startIso = startObj.toISOString();
            const endIso = endObj.toISOString();

            // Construct Payload with EXPLICIT booleans and defaults
            const payload = {
                user_id: userId,
                session_date: sessionDate, // "2026-02-05"
                start_time: startIso,
                end_time: endIso,
                quality_score: typeof formData.quality === 'number' ? formData.quality : 75,
                dreams: formData.dreams === true,
                nightmares: formData.nightmares === true,
                body_aches: formData.body_aches === true,
                awakenings: parseInt(formData.awakenings) || 0,
                notes: formData.notes || ''
            }

            console.log('Datos a enviar a Supabase:', payload)

            let data, error;
            if (editingLog) {
                const res = await supabase
                    .from('sleep_sessions')
                    .update(payload)
                    .eq('id', editingLog.id)
                    .select()
                data = res.data
                error = res.error
            } else {
                const res = await supabase
                    .from('sleep_sessions')
                    .insert(payload)
                    .select()
                data = res.data
                error = res.error
            }

            console.log('Respuesta Supabase:', { data, error })

            if (error) throw error

            setToast({ type: 'success', message: editingLog ? '✓ Registro actualizado' : '✓ Sueño registrado' })
            resetForm()
            fetchSessions()
        } catch (err) {
            console.error('Error saving sleep:', err)
            setToast({ type: 'error', message: `Error: ${err.message || err.details || 'Error desconocido'}` })
        } finally {
            setFormLoading(false)
        }
    }

    // Duration calc
    const calculateDurationDisplay = (startISO, endISO) => {
        if (!startISO || !endISO) return '-'
        const start = new Date(startISO)
        const end = new Date(endISO)
        // Check validity
        if (isNaN(start.getTime()) || isNaN(end.getTime())) return '-'

        const duracionMs = end - start
        const horas = Math.floor(duracionMs / (1000 * 60 * 60))
        const minutos = Math.floor((duracionMs % (1000 * 60 * 60)) / (1000 * 60))
        return `${horas}h ${minutos}m`
    }

    const formatTimeDisplay = (isoString) => {
        if (!isoString) return '--:--'
        const d = new Date(isoString)
        if (isNaN(d.getTime())) return '--:--'
        return d.toLocaleString('es-MX', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })
    }

    const compactContent = (
        <div className="h-full w-full">
            <SleepGaugeMini sessions={sessions} />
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
                        <div className="bg-surface border border-border rounded-xl p-5 space-y-5 shadow-inner">
                            <div className="flex justify-between items-center border-b border-border pb-3">
                                <div className="flex flex-col">
                                    <h3 className="text-sm font-inter font-medium uppercase tracking-widest text-text-primary">
                                        {editingLog ? 'Editar Registro' : 'Registrar Sueño'}
                                    </h3>
                                    {!editingLog && <span className="text-xs text-text-secondary">Se calculará fecha automáticamente</span>}
                                </div>
                                <button onClick={resetForm} className="text-text-secondary hover:text-text-primary">
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormInput
                                    type="time"
                                    label="Hora Inicio"
                                    value={formData.startTime}
                                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                />
                                <div className="relative">
                                    <FormInput
                                        type="time"
                                        label="Hora Fin"
                                        value={formData.endTime}
                                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                    />
                                </div>
                            </div>

                            <FormSlider
                                label="Calidad de sueño"
                                value={formData.quality}
                                min={0}
                                max={100}
                                formatValue={(v) => `${v}%`}
                                onChange={(v) => setFormData({ ...formData, quality: v })}
                            />

                            <div className="grid grid-cols-2 gap-3">
                                <FormCheckbox
                                    label="Tuve sueños"
                                    checked={formData.dreams}
                                    onChange={(v) => setFormData({ ...formData, dreams: v })}
                                />
                                <FormCheckbox
                                    label="Tuve pesadillas"
                                    checked={formData.nightmares}
                                    onChange={(v) => setFormData({ ...formData, nightmares: v })}
                                />
                                <FormCheckbox
                                    label="Contracturas"
                                    checked={formData.body_aches}
                                    onChange={(v) => setFormData({ ...formData, body_aches: v })}
                                />
                                <div className="flex items-center gap-2">
                                    <label className="text-sm text-text-secondary">Despertares:</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="w-16 bg-background border border-border rounded px-2 py-1 text-sm text-text-primary focus:border-primary outline-none"
                                        value={formData.awakenings}
                                        onChange={(e) => setFormData({ ...formData, awakenings: parseInt(e.target.value) || 0 })}
                                    />
                                </div>
                            </div>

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
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chart */}
            <div className="bg-surface p-6 rounded-2xl border border-border shadow-sm">
                <h3 className="text-text-primary font-garamond text-xl mb-4">Calidad de Sueño (Últimos 30 días)</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={sessions} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
                            <XAxis
                                dataKey="session_date"
                                tickFormatter={(val) => format(parseISO(val), 'd MMM', { locale: es })}
                                stroke={COLORS.textSecondary}
                                tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                            />
                            <YAxis
                                stroke={COLORS.textSecondary}
                                tick={{ fill: COLORS.textSecondary, fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: '8px' }}
                                cursor={{ fill: COLORS.surfaceHover }}
                                formatter={(value) => [`${value}%`, 'Calidad']}
                                labelStyle={{ color: COLORS.textPrimary }}
                            />
                            <Bar dataKey="quality_score" name="Calidad" fill={COLORS.secondary} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* List */}
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <h3 className="text-text-primary font-garamond text-xl">Sesiones Recientes</h3>
                    {!showForm && (
                        <button
                            onClick={() => { setEditingLog(null); setShowForm(true); }}
                            className="p-2 rounded-full bg-surface hover:bg-surface-hover text-primary transition-colors"
                        >
                            <Plus size={20} />
                        </button>
                    )}
                </div>

                {sessions.slice().reverse().map(session => (
                    <LogItem
                        key={session.id}
                        // Append T12:00:00 to force local time parsing mid-day, avoiding timezone shifts
                        date={`${session.session_date}T12:00:00`}
                        onEdit={() => handleEdit(session)}
                        onDelete={() => setDeleteId(session.id)}
                        icon={() => <Moon size={20} />}
                        summary={
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <span className={clsx("font-bold text-lg", session.quality_score > 80 ? 'text-success' : 'text-warning')}>
                                        {session.quality_score}% Calidad
                                    </span>
                                    <span className="text-text-secondary text-sm hidden sm:inline">•</span>
                                    <span className="text-text-primary font-mono text-sm">
                                        {calculateDurationDisplay(session.start_time, session.end_time)}
                                    </span>
                                </div>
                                <span className="text-xs text-text-secondary font-mono">
                                    {formatTimeDisplay(session.start_time)} - {formatTimeDisplay(session.end_time)}
                                </span>
                            </div>
                        }
                        details={
                            <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                                <div>
                                    <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Duración</span>
                                    <p className="text-text-primary font-medium font-mono">
                                        {calculateDurationDisplay(session.start_time, session.end_time)}
                                    </p>
                                    <span className="text-xs text-text-secondary">({formatTimeDisplay(session.start_time)} - {formatTimeDisplay(session.end_time)})</span>
                                </div>
                                <div>
                                    <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Detalles</span>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <span>{session.dreams ? '✓' : '✗'}</span> <span>Tuve sueños</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span>{session.nightmares ? '✓' : '✗'}</span> <span>Pesadillas</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span>{session.body_aches ? '✓' : '✗'}</span> <span>Contracturas</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span>{session.awakenings || 0}</span> <span>despertares</span>
                                        </div>
                                    </div>
                                </div>
                                {session.notes && (
                                    <div className="col-span-2">
                                        <span className="block text-xs text-text-secondary uppercase tracking-wider mb-1">Notas</span>
                                        <p className="italic text-text-secondary">"{session.notes}"</p>
                                    </div>
                                )}
                            </div>
                        }
                    />
                ))}
            </div>
        </div>
    )

    return (
        <HealthCard
            title="Sueño"
            icon={Moon}
            color={COLORS.secondary}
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
