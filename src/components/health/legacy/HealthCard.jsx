import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save } from 'lucide-react'
import clsx from 'clsx'
import { COLORS } from '../../styles/theme'

export default function HealthCard({
    title,
    icon: Icon,
    color,
    children, // Content for Expanded view
    compactContent, // Content for Collapsed view
    onSave, // Function to handle "Guardado hoy"
    hideFooter = false // New prop to hide the footer button
}) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <motion.div
                layoutId={`card-${title}`}
                className={clsx(
                    "bg-surface rounded-2xl p-6 cursor-pointer relative overflow-hidden group shadow-card border border-transparent hover:border-border transition-colors h-full flex flex-col"
                )}
                onClick={() => setIsOpen(true)}
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-text-primary">
                        <div className="p-2 bg-surface-hover rounded-lg">
                            <Icon className="w-6 h-6 opacity-90" style={{ color }} />
                        </div>
                        <span className="font-garamond text-xl font-medium tracking-tight">{title}</span>
                    </div>
                    {/* subtle indicator */}
                    <div className="w-2 h-2 rounded-full ring-2 ring-surface" style={{ backgroundColor: color }}></div>
                </div>

                <div className="flex-1 flex flex-col justify-end mt-2">
                    {compactContent}
                </div>
            </motion.div>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setIsOpen(false)}
                        />

                        <motion.div
                            layoutId={`card-${title}`}
                            className="bg-background w-full max-w-4xl h-[90vh] max-h-[800px] rounded-3xl overflow-hidden relative z-10 flex flex-col shadow-modal border border-border"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-border flex justify-between items-center bg-surface/30 backdrop-blur-md">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-surface border border-border">
                                        <Icon className="w-7 h-7" style={{ color }} />
                                    </div>
                                    <div>
                                        <h2 className="font-garamond text-3xl font-bold text-text-primary">{title}</h2>
                                        <p className="text-sm text-text-secondary font-inter tracking-wide uppercase mt-1">Últimos 30 días</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-surface rounded-full transition-colors text-text-secondary hover:text-text-primary"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-surface-hover scrollbar-track-transparent">
                                {children}
                            </div>

                            {/* Sticky Footer - Conditionally Rendered */}
                            {!hideFooter && (
                                <div className="p-6 border-t border-border bg-surface/30 backdrop-blur-md">
                                    <button
                                        onClick={onSave}
                                        className="w-full py-3.5 rounded-xl bg-primary text-background font-bold font-inter hover:opacity-90 transition-all flex items-center justify-center gap-2 active:scale-[0.98] shadow-lg shadow-primary/20"
                                    >
                                        <Save className="w-5 h-5" />
                                        GUARDAR HOY
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    )
}
