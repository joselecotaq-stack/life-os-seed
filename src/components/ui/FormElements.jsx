import React, { useState, useEffect, useRef } from 'react'
import { X, Check } from 'lucide-react'
import clsx from 'clsx'
import { COLORS } from '../../styles/theme'

export function FormInput({ label, error, ...props }) {
    return (
        <div className="flex flex-col gap-1.5">
            {label && <label className="text-xs font-inter font-medium text-text-secondary uppercase tracking-wider">{label}</label>}
            <input
                className={clsx(
                    "bg-background border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm font-inter placeholder:text-text-secondary/50 focus:outline-none focus:border-primary transition-colors",
                    error && "border-error"
                )}
                {...props}
            />
            {error && <span className="text-xs text-error font-inter">{error}</span>}
        </div>
    )
}

export function FormTextarea({ label, error, ...props }) {
    return (
        <div className="flex flex-col gap-1.5">
            {label && <label className="text-xs font-inter font-medium text-text-secondary uppercase tracking-wider">{label}</label>}
            <textarea
                className={clsx(
                    "bg-background border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm font-inter placeholder:text-text-secondary/50 focus:outline-none focus:border-primary transition-colors resize-none",
                    error && "border-error"
                )}
                {...props}
            />
            {error && <span className="text-xs text-error font-inter">{error}</span>}
        </div>
    )
}

export function FormSelect({ label, error, children, ...props }) {
    return (
        <div className="flex flex-col gap-1.5">
            {label && <label className="text-xs font-inter font-medium text-text-secondary uppercase tracking-wider">{label}</label>}
            <select
                className={clsx(
                    "bg-background border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm font-inter focus:outline-none focus:border-primary transition-colors appearance-none",
                    error && "border-error"
                )}
                {...props}
            >
                {children}
            </select>
            {error && <span className="text-xs text-error font-inter">{error}</span>}
        </div>
    )
}

export function FormSlider({ label, value, min, max, onChange, leftIcon: LeftIcon, rightIcon: RightIcon, formatValue = (v) => v }) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
                {label && <label className="text-xs font-inter font-medium text-text-secondary uppercase tracking-wider">{label}</label>}
                <span className="text-primary font-bold font-inter">{formatValue(value)}</span>
            </div>
            <div className="flex items-center gap-3">
                {LeftIcon && <LeftIcon className="w-4 h-4 text-text-secondary" />}
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="w-full h-1.5 bg-surface-hover rounded-full appearance-none cursor-pointer accent-primary"
                />
                {RightIcon && <RightIcon className="w-5 h-5 text-text-secondary" />}
            </div>
        </div>
    )
}

export function ChipInput({ label, tags = [], onAddTag, onRemoveTag, placeholder = "Escribe y presiona Enter..." }) {
    const [input, setInput] = useState('')

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && input.trim()) {
            e.preventDefault()
            if (tags.length < 5) {
                onAddTag(input.trim())
                setInput('')
            }
        }
    }

    return (
        <div className="flex flex-col gap-2">
            {label && <label className="text-xs font-inter font-medium text-text-secondary uppercase tracking-wider">{label}</label>}
            <div className="flex flex-wrap gap-2 mb-1">
                {tags.map((tag, index) => (
                    <span key={index} className="bg-surface-hover border border-border text-text-primary text-xs px-2 py-1 rounded-md flex items-center gap-1">
                        {tag}
                        <button onClick={() => onRemoveTag(tag)} className="hover:text-error transition-colors">
                            <X size={12} />
                        </button>
                    </span>
                ))}
            </div>
            <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => {
                    if (input.trim() && tags.length < 5) {
                        onAddTag(input.trim())
                        setInput('')
                    }
                }}
                placeholder={tags.length >= 5 ? "Máximo 5 tags" : placeholder}
                disabled={tags.length >= 5}
                className="bg-background border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm font-inter placeholder:text-text-secondary/50 focus:outline-none focus:border-primary transition-colors"
            />
        </div>
    )
}

export function FormCheckbox({ label, checked, onChange }) {
    return (
        <label className="flex items-center gap-3 cursor-pointer group select-none">
            <div
                className={clsx(
                    "w-5 h-5 rounded border flex items-center justify-center transition-all duration-200",
                    checked ? "bg-primary border-primary" : "bg-background border-border group-hover:border-primary/50"
                )}
            >
                {checked && <Check size={14} className="text-background" strokeWidth={3} />}
            </div>
            <span className={clsx("text-sm font-inter transition-colors", checked ? "text-text-primary font-medium" : "text-text-secondary")}>
                {label}
            </span>
            <input type="checkbox" className="hidden" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        </label>
    )
}
