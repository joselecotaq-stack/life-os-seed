import React from 'react'
import { Home, ClipboardList, Heart, Music, PenTool, Code } from 'lucide-react'
import clsx from 'clsx'

const ROOMS = [
    { id: 'central', label: 'Central', icon: Home },
    { id: 'proyectos', label: 'Proyectos', icon: ClipboardList },
    { id: 'salud', label: 'Salud', icon: Heart },
    { id: 'estudio', label: 'Estudio', icon: Music },
    { id: 'contenido', label: 'Contenido', icon: PenTool },
    { id: 'desarrollo', label: 'Desarrollo', icon: Code },
]

export default function Sidebar({ currentRoom, onNavigate }) {
    return (
        <aside className="fixed left-0 top-0 bottom-0 w-[240px] bg-background border-r border-border hidden md:flex flex-col z-50">
            <div className="p-8">
                <h1 className="text-2xl font-garamond font-bold text-text-primary tracking-tight">Life OS</h1>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {ROOMS.map((room) => {
                    const isActive = currentRoom === room.id
                    const Icon = room.icon

                    return (
                        <button
                            key={room.id}
                            onClick={() => onNavigate(room.id)}
                            className={clsx(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group text-left outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 focus:ring-offset-background",
                                isActive
                                    ? "bg-surface text-text-primary border-l-4 border-primary"
                                    : "text-text-secondary hover:bg-surface hover:text-text-primary border-l-4 border-transparent"
                            )}
                        >
                            <Icon
                                size={20}
                                className={clsx(
                                    "transition-colors",
                                    isActive ? "text-primary" : "text-text-secondary group-hover:text-text-primary"
                                )}
                            />
                            <span className="font-inter font-medium tracking-wide text-sm uppercase">{room.label}</span>
                        </button>
                    )
                })}
            </nav>

            <div className="p-4 border-t border-border">
                <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary shadow-lg" />
                    <div>
                        <p className="text-sm font-semibold text-text-primary">Selo</p>
                        <p className="text-xs text-text-secondary">Online</p>
                    </div>
                </div>
            </div>
        </aside>
    )
}
