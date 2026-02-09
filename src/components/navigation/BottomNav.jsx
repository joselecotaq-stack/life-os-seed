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

export default function BottomNav({ currentRoom, onNavigate }) {
    return (
        <nav className="fixed bottom-0 left-0 right-0 h-[64px] bg-background border-t border-border flex md:hidden items-center justify-around px-2 z-50 safe-area-bottom">
            {ROOMS.map((room) => {
                const isActive = currentRoom === room.id
                const Icon = room.icon

                return (
                    <button
                        key={room.id}
                        onClick={() => onNavigate(room.id)}
                        className="flex flex-col items-center justify-center w-full h-full space-y-1 outline-none focus:text-primary"
                    >
                        <Icon
                            size={20}
                            className={clsx(
                                "transition-colors",
                                isActive ? "text-primary" : "text-text-secondary"
                            )}
                        />
                        <span className={clsx(
                            "text-[10px] font-inter tracking-wide transition-colors uppercase",
                            isActive ? "text-primary font-bold" : "text-text-secondary font-medium"
                        )}>
                            {room.label}
                        </span>
                    </button>
                )
            })}
        </nav>
    )
}
