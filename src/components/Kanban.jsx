import React, { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { supabase } from '../lib/supabase'
import { Loader2, AlertCircle } from 'lucide-react'
import clsx from 'clsx'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const COLUMNS = [
    { id: 'todo', title: 'Por iniciar', color: 'border-l-4 border-l-primary' },
    { id: 'in_progress', title: 'En progreso', color: 'border-l-4 border-l-secondary' },
    { id: 'done', title: 'Finalizado', color: 'border-l-4 border-l-success' }
]

export default function Kanban() {
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [toast, setToast] = useState(null)

    useEffect(() => {
        fetchTasks()
    }, [])

    // Auto-hide toast
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 2000)
            return () => clearTimeout(timer)
        }
    }, [toast])

    const fetchTasks = async () => {
        try {
            setLoading(true)
            const { data: { user } } = await supabase.auth.getUser()

            // Fallback to test user ID if no auth user (matches Health Trackers)
            const currentUserId = user ? user.id : '33cd079b-fec6-451a-af8d-a82dd060832c'

            const query = supabase
                .from('tasks')
                .select('*')
                .order('position')
                .eq('user_id', currentUserId)

            const { data, error: fetchError } = await query

            if (fetchError) throw fetchError
            setTasks(data || [])
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result

        if (!destination) return
        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) return

        // Optimistic Update
        const updatedTasks = Array.from(tasks)
        const taskIndex = updatedTasks.findIndex(t => t.id === draggableId)
        const [movedTask] = updatedTasks.splice(taskIndex, 1)

        movedTask.status = destination.droppableId
        setTasks([...updatedTasks, movedTask])

        try {
            const { error: updateError } = await supabase
                .from('tasks')
                .update({ status: destination.droppableId })
                .eq('id', draggableId)

            if (updateError) throw updateError
            setToast('Guardado')
        } catch (err) {
            console.error('Update failed', err)
            setToast('Error al guardar')
            fetchTasks() // Revert on error
        }
    }

    if (loading && tasks.length === 0) {
        return (
            <div className="flex h-full w-full gap-4 p-8 bg-background">
                {[1, 2, 3].map(i => (
                    <div key={i} className="flex-1 rounded-lg bg-surface p-4 animate-pulse">
                        <div className="h-6 w-1/3 bg-surface-hover mb-4 rounded"></div>
                        <div className="space-y-3">
                            <div className="h-24 bg-surface-hover rounded"></div>
                            <div className="h-24 bg-surface-hover rounded"></div>
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-text-primary">
                <AlertCircle className="w-10 h-10 text-error mb-2" />
                <p className="mb-4 text-text-secondary">Error cargando tareas: {error}</p>
                <button
                    onClick={fetchTasks}
                    className="px-4 py-2 bg-primary text-background font-bold rounded hover:opacity-90 transition-opacity"
                >
                    Reintentar
                </button>
            </div>
        )
    }

    return (
        <div className="h-full bg-background text-text-primary font-inter">
            {toast && (
                <div className={clsx(
                    "fixed top-4 right-4 px-4 py-3 rounded-lg shadow-toast transition-all transform duration-300 z-50 font-medium",
                    toast === 'Guardado' ? "bg-surface border-l-4 border-success text-text-primary" : "bg-surface border-l-4 border-error text-text-primary"
                )}>
                    {toast}
                </div>
            )}

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full pb-8">
                    {COLUMNS.map(col => {
                        const colTasks = tasks.filter(t => t.status === col.id)

                        return (
                            <div key={col.id} className="flex flex-col bg-surface rounded-xl overflow-hidden shadow-card border border-border h-full max-h-full">
                                {/* Header */}
                                <div className={clsx("p-4 border-b border-border flex justify-between items-center bg-surface/50", col.color)}>
                                    <h2 className="font-garamond text-xl font-semibold tracking-wide text-text-primary">{col.title}</h2>
                                    <span className="bg-surface-hover text-xs px-2 py-1 rounded-full text-text-secondary">
                                        {colTasks.length}
                                    </span>
                                </div>

                                {/* Droppable Area */}
                                <Droppable droppableId={col.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={clsx(
                                                "flex-1 p-3 overflow-y-auto space-y-3 transition-colors scrollbar-thin scrollbar-thumb-surface-hover scrollbar-track-transparent",
                                                snapshot.isDraggingOver ? "bg-surface-hover/20" : ""
                                            )}
                                        >
                                            {colTasks.length === 0 && !snapshot.isDraggingOver ? (
                                                <div className="text-center py-10 text-text-secondary italic text-sm">
                                                    No hay tareas en esta columna
                                                </div>
                                            ) : (
                                                colTasks.map((task, index) => (
                                                    <KanbanCard key={task.id} task={task} index={index} />
                                                ))
                                            )}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        )
                    })}
                </div>
            </DragDropContext>
        </div>
    )
}

function KanbanCard({ task, index }) {
    const isHighPriority = task.priority === 1

    return (
        <Draggable draggableId={String(task.id)} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={clsx(
                        "bg-surface-hover p-4 rounded-lg shadow-sm border border-transparent group hover:border-border transition-all",
                        snapshot.isDragging ? "shadow-2xl ring-2 ring-secondary rotate-2" : "hover:scale-[1.01]"
                    )}
                    style={provided.draggableProps.style}
                >
                    {/* Priority Badge */}
                    <div className="flex justify-between items-start mb-2">
                        <span className={clsx(
                            "text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded",
                            isHighPriority ? "bg-primary text-background" : "bg-border text-text-secondary"
                        )}>
                            {isHighPriority ? 'Alta Prioridad' : 'Normal'}
                        </span>
                        {task.due_at && (
                            <span className="text-xs text-text-secondary font-mono">
                                {format(new Date(task.due_at), 'd MMM', { locale: es })}
                            </span>
                        )}
                    </div>

                    <h3 className="text-lg font-semibold text-text-primary mb-1 leading-tight font-inter">
                        {task.title}
                    </h3>

                    <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
                        {task.description}
                    </p>
                </div>
            )}
        </Draggable>
    )
}
