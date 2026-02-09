import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Sparkles, Copy, Check, Music, Mic2, Zap,
    RefreshCw, History, ChevronDown, ChevronUp
} from 'lucide-react'

export default function SunoExpert() {
    const [selectedGenre, setSelectedGenre] = useState(null)
    const [selectedMood, setSelectedMood] = useState(null)
    const [selectedStyle, setSelectedStyle] = useState(null)
    const [customPrompt, setCustomPrompt] = useState('')
    const [generatedPrompt, setGeneratedPrompt] = useState('')
    const [copied, setCopied] = useState(false)
    const [showHistory, setShowHistory] = useState(false)
    const [history, setHistory] = useState([])

    const genres = [
        { id: 'pop', label: 'Pop', emoji: '🎤' },
        { id: 'rock', label: 'Rock', emoji: '🎸' },
        { id: 'electronic', label: 'Electrónica', emoji: '🎧' },
        { id: 'hiphop', label: 'Hip-Hop', emoji: '🎤' },
        { id: 'latin', label: 'Latina', emoji: '💃' },
        { id: 'indie', label: 'Indie', emoji: '🌙' },
        { id: 'jazz', label: 'Jazz', emoji: '🎷' },
        { id: 'classical', label: 'Clásica', emoji: '🎻' }
    ]

    const moods = [
        { id: 'happy', label: 'Alegre', color: 'bg-yellow-500' },
        { id: 'sad', label: 'Melancólico', color: 'bg-blue-500' },
        { id: 'energetic', label: 'Energético', color: 'bg-red-500' },
        { id: 'chill', label: 'Relajado', color: 'bg-green-500' },
        { id: 'dark', label: 'Oscuro', color: 'bg-purple-500' },
        { id: 'romantic', label: 'Romántico', color: 'bg-pink-500' }
    ]

    const styles = [
        { id: 'modern', label: 'Moderno' },
        { id: 'retro', label: 'Retro 80s' },
        { id: 'vintage', label: 'Vintage' },
        { id: 'futuristic', label: 'Futurista' },
        { id: 'organic', label: 'Orgánico' },
        { id: 'experimental', label: 'Experimental' }
    ]

    const tips = [
        '🎯 Sé específico con los instrumentos que quieres',
        '🎙️ Indica el tipo de voz: male, female, choir, whispered',
        '📊 Usa BPM para controlar el tempo: "120 bpm"',
        '🎹 Menciona la progresión de acordes si la conoces',
        '🌍 Especifica el idioma para las letras',
        '📝 Describe la estructura: verse, chorus, bridge'
    ]

    const templates = [
        {
            name: 'Pop Épico',
            prompt: 'Epic pop anthem, soaring vocals, powerful drums, synth pads, inspirational, 120 bpm, major key, verse-chorus structure'
        },
        {
            name: 'Lo-Fi Chill',
            prompt: 'Lo-fi hip hop beat, vinyl crackle, mellow piano chords, soft drums, jazzy, relaxing study music, 85 bpm'
        },
        {
            name: 'Rock Alternativo',
            prompt: 'Alternative rock, distorted guitars, energetic drums, raw male vocals, emotional lyrics, 130 bpm, minor key'
        },
        {
            name: 'Reggaetón',
            prompt: 'Reggaeton beat, dembow rhythm, catchy hook, latin percussion, sensual, party vibe, 95 bpm, Spanish lyrics'
        }
    ]

    const generatePrompt = () => {
        let parts = []

        if (selectedGenre) {
            const genre = genres.find(g => g.id === selectedGenre)
            parts.push(genre.label.toLowerCase())
        }

        if (selectedMood) {
            const mood = moods.find(m => m.id === selectedMood)
            parts.push(mood.label.toLowerCase())
        }

        if (selectedStyle) {
            const style = styles.find(s => s.id === selectedStyle)
            parts.push(style.label.toLowerCase())
        }

        if (customPrompt.trim()) {
            parts.push(customPrompt.trim())
        }

        // Add some default enhancements
        if (parts.length > 0) {
            parts.push('high quality production')
        }

        const prompt = parts.join(', ')
        setGeneratedPrompt(prompt)

        if (prompt) {
            setHistory(prev => [{ prompt, timestamp: new Date() }, ...prev.slice(0, 9)])
        }
    }

    const copyToClipboard = () => {
        navigator.clipboard.writeText(generatedPrompt)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const useTemplate = (template) => {
        setGeneratedPrompt(template.prompt)
    }

    const clearAll = () => {
        setSelectedGenre(null)
        setSelectedMood(null)
        setSelectedStyle(null)
        setCustomPrompt('')
        setGeneratedPrompt('')
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-xl p-6 border border-pink-500/20">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center">
                        <Sparkles size={24} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-text-primary">Experto en Suno AI</h2>
                        <p className="text-sm text-text-secondary">Genera prompts optimizados para crear música</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Options */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Genre Selection */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <h3 className="text-lg font-semibold text-text-primary mb-4">1. Género</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {genres.map(genre => (
                                <button
                                    key={genre.id}
                                    onClick={() => setSelectedGenre(selectedGenre === genre.id ? null : genre.id)}
                                    className={`p-3 rounded-lg text-left transition ${selectedGenre === genre.id
                                            ? 'bg-primary text-background'
                                            : 'bg-background hover:bg-surface-hover text-text-primary'
                                        }`}
                                >
                                    <span className="text-xl mr-2">{genre.emoji}</span>
                                    <span className="font-medium">{genre.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Mood Selection */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <h3 className="text-lg font-semibold text-text-primary mb-4">2. Estado de ánimo</h3>
                        <div className="flex flex-wrap gap-3">
                            {moods.map(mood => (
                                <button
                                    key={mood.id}
                                    onClick={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition flex items-center gap-2 ${selectedMood === mood.id
                                            ? 'bg-primary text-background'
                                            : 'bg-background hover:bg-surface-hover text-text-primary'
                                        }`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${mood.color}`} />
                                    {mood.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Style Selection */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <h3 className="text-lg font-semibold text-text-primary mb-4">3. Estilo</h3>
                        <div className="flex flex-wrap gap-3">
                            {styles.map(style => (
                                <button
                                    key={style.id}
                                    onClick={() => setSelectedStyle(selectedStyle === style.id ? null : style.id)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedStyle === style.id
                                            ? 'bg-primary text-background'
                                            : 'bg-background hover:bg-surface-hover text-text-primary'
                                        }`}
                                >
                                    {style.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Custom Input */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <h3 className="text-lg font-semibold text-text-primary mb-4">4. Detalles adicionales</h3>
                        <textarea
                            value={customPrompt}
                            onChange={(e) => setCustomPrompt(e.target.value)}
                            placeholder="Ej: female vocals, acoustic guitar, 100 bpm, Spanish lyrics about love..."
                            className="w-full p-4 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-primary outline-none"
                            rows={3}
                        />
                    </div>

                    {/* Generate Button */}
                    <div className="flex gap-3">
                        <button
                            onClick={generatePrompt}
                            className="flex-1 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-xl font-semibold hover:opacity-90 transition flex items-center justify-center gap-2"
                        >
                            <Zap size={20} />
                            Generar Prompt
                        </button>
                        <button
                            onClick={clearAll}
                            className="px-4 py-4 bg-surface-hover text-text-secondary rounded-xl hover:text-text-primary transition"
                        >
                            <RefreshCw size={20} />
                        </button>
                    </div>

                    {/* Generated Prompt */}
                    <AnimatePresence>
                        {generatedPrompt && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-6 border border-primary/30"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="font-semibold text-text-primary">Tu Prompt</h3>
                                    <button
                                        onClick={copyToClipboard}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-primary text-background rounded-lg text-sm hover:opacity-90 transition"
                                    >
                                        {copied ? <Check size={16} /> : <Copy size={16} />}
                                        {copied ? 'Copiado!' : 'Copiar'}
                                    </button>
                                </div>
                                <p className="text-text-primary font-mono text-sm p-4 bg-background/50 rounded-lg">
                                    {generatedPrompt}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Right Column - Tips & Templates */}
                <div className="space-y-6">
                    {/* Templates */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <h3 className="text-lg font-semibold text-text-primary mb-4">Templates</h3>
                        <div className="space-y-3">
                            {templates.map((template, i) => (
                                <button
                                    key={i}
                                    onClick={() => useTemplate(template)}
                                    className="w-full p-3 bg-background rounded-lg text-left hover:bg-surface-hover transition group"
                                >
                                    <p className="font-medium text-text-primary group-hover:text-primary transition">
                                        {template.name}
                                    </p>
                                    <p className="text-xs text-text-secondary line-clamp-2 mt-1">
                                        {template.prompt}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tips */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <h3 className="text-lg font-semibold text-text-primary mb-4">Tips para Suno</h3>
                        <div className="space-y-3">
                            {tips.map((tip, i) => (
                                <p key={i} className="text-sm text-text-secondary">
                                    {tip}
                                </p>
                            ))}
                        </div>
                    </div>

                    {/* History */}
                    <div className="bg-surface rounded-xl shadow-card border border-border overflow-hidden">
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className="w-full p-4 flex items-center justify-between hover:bg-surface-hover transition"
                        >
                            <div className="flex items-center gap-2">
                                <History size={18} className="text-text-secondary" />
                                <span className="font-semibold text-text-primary">Historial</span>
                            </div>
                            {showHistory ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>

                        <AnimatePresence>
                            {showHistory && (
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: 'auto' }}
                                    exit={{ height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="p-4 pt-0 space-y-2 max-h-48 overflow-y-auto">
                                        {history.length === 0 ? (
                                            <p className="text-sm text-text-secondary text-center py-4">
                                                Aún no has generado prompts
                                            </p>
                                        ) : (
                                            history.map((item, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => setGeneratedPrompt(item.prompt)}
                                                    className="w-full p-2 bg-background rounded text-left text-xs text-text-secondary hover:bg-surface-hover transition truncate"
                                                >
                                                    {item.prompt}
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    )
}
