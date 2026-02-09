import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import clsx from 'clsx'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function LogItem({
    date,
    summary,
    details,
    onEdit,
    onDelete,
    icon: Icon
}) {
    const [isExpanded, setIsExpanded] = useState(false)

    return (
        <div className="bg-surface-hover rounded-xl border border-transparent hover:border-border transition-all group overflow-hidden">
            {/* Header / Summary Row */}
            <div
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center justify-between p-4 cursor-pointer"
            >
                <div className="flex items-center gap-4">
                    {Icon && (
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-inner bg-surface text-text-primary">
                            <Icon />
                        </div>
                    )}
                    <div>
                        {summary}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-text-secondary text-sm font-mono hidden sm:block">
                        {format(new Date(date), 'd MMM', { locale: es })}
                    </span>
                    <button className="text-text-secondary hover:text-text-primary transition-colors">
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                </div>
            </div>

            {/* Expanded Details */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-surface/50 border-t border-border/50"
                    >
                        <div className="p-4 pt-2">
                            {/* Details Content */}
                            <div className="mb-4 text-sm text-text-secondary font-inter leading-relaxed">
                                {details}
                            </div>

                            {/* Actions Footer */}
                            <div className="flex justify-end items-center gap-2 pt-3 border-t border-border/50">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onEdit(); }}
                                    className="p-2 rounded-md hover:bg-surface text-text-secondary hover:text-primary transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                                    aria-label="Editar registro"
                                >
                                    <Edit2 size={14} /> Editar
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                                    className="p-2 rounded-md hover:bg-surface text-text-secondary hover:text-error transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                                    aria-label="Eliminar registro"
                                >
                                    <Trash2 size={14} /> Eliminar
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export function ConfirmDeleteModal({ isOpen, onClose, onConfirm }) {
    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative bg-surface p-6 rounded-2xl shadow-modal border border-border w-full max-w-sm"
            >
                <h3 className="font-garamond text-xl font-bold text-text-primary mb-2">¿Eliminar registro?</h3>
                <p className="text-sm text-text-secondary font-inter mb-6">Esta acción no se puede deshacer.</p>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2.5 rounded-lg border border-border text-text-secondary hover:bg-surface-hover font-medium text-sm transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={() => { onConfirm(); onClose(); }}
                        className="flex-1 py-2.5 rounded-lg bg-error text-white hover:bg-error/90 font-medium text-sm transition-colors shadow-lg shadow-error/20"
                    >
                        Eliminar
                    </button>
                </div>
            </motion.div>
        </div>
    )
}
