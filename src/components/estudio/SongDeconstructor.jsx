import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Search, Music, Clock, Hash, Volume2,
    BarChart2, Play, Layers, ChevronRight
} from 'lucide-react'

export default function SongDeconstructor() {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedSong, setSelectedSong] = useState(null)
    const [isAnalyzing, setIsAnalyzing] = useState(false)

    const sampleSongs = [
        { id: 1, title: 'Blinding Lights', artist: 'The Weeknd' },
        { id: 2, title: 'Bad Guy', artist: 'Billie Eilish' },
        { id: 3, title: 'Shape of You', artist: 'Ed Sheeran' },
        { id: 4, title: 'Uptown Funk', artist: 'Bruno Mars' }
    ]

    const analysisData = {
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        bpm: 171,
        key: 'F minor',
        duration: '3:20',
        energy: 85,
        danceability: 75,
        valence: 48,
        sections: [
            { name: 'Intro', start: 0, duration: 8, color: 'bg-blue-500' },
            { name: 'Verso 1', start: 8, duration: 24, color: 'bg-purple-500' },
            { name: 'Pre-Coro', start: 32, duration: 8, color: 'bg-pink-500' },
            { name: 'Coro', start: 40, duration: 24, color: 'bg-primary' },
            { name: 'Verso 2', start: 64, duration: 24, color: 'bg-purple-500' },
            { name: 'Pre-Coro', start: 88, duration: 8, color: 'bg-pink-500' },
            { name: 'Coro', start: 96, duration: 24, color: 'bg-primary' },
            { name: 'Puente', start: 120, duration: 16, color: 'bg-green-500' },
            { name: 'Coro Final', start: 136, duration: 32, color: 'bg-primary' },
            { name: 'Outro', start: 168, duration: 12, color: 'bg-gray-500' }
        ],
        chords: ['Fm', 'Cm', 'Ab', 'Eb'],
        insights: [
            'El synth principal usa una onda de sierra con mucho chorus',
            'La batería combina drum machine estilo 80s con snare reverb largo',
            'El bajo tiene un sidechaining muy pronunciado',
            'La voz tiene autotune sutil y delay stereo'
        ]
    }

    const handleAnalyze = () => {
        if (!searchQuery.trim()) return
        setIsAnalyzing(true)
        setTimeout(() => {
            setSelectedSong(analysisData)
            setIsAnalyzing(false)
        }, 1500)
    }

    const totalDuration = analysisData.sections.reduce((acc, s) => acc + s.duration, 0)

    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                <h2 className="text-xl font-semibold text-text-primary mb-4">
                    Analiza cualquier canción
                </h2>

                <div className="flex gap-3">
                    <div className="flex-1 relative">
                        <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                            placeholder="Nombre de canción o link de Spotify..."
                            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none"
                        />
                    </div>
                    <button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                        className="px-6 py-3 bg-primary text-background rounded-xl hover:opacity-90 transition font-medium disabled:opacity-50"
                    >
                        {isAnalyzing ? 'Analizando...' : 'Analizar'}
                    </button>
                </div>

                {/* Quick Suggestions */}
                <div className="flex flex-wrap gap-2 mt-4">
                    <span className="text-sm text-text-secondary">Prueba con:</span>
                    {sampleSongs.map(song => (
                        <button
                            key={song.id}
                            onClick={() => setSearchQuery(`${song.title} - ${song.artist}`)}
                            className="px-3 py-1 bg-background text-sm text-text-secondary rounded-full hover:bg-surface-hover transition"
                        >
                            {song.title}
                        </button>
                    ))}
                </div>
            </div>

            {/* Analysis Results */}
            {selectedSong && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                >
                    {/* Song Header */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <div className="flex items-start gap-4">
                            <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                                <Music size={32} className="text-white" />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold text-text-primary">{selectedSong.title}</h2>
                                <p className="text-text-secondary">{selectedSong.artist}</p>

                                <div className="flex flex-wrap gap-4 mt-3">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Hash size={16} className="text-primary" />
                                        <span className="text-text-secondary">BPM:</span>
                                        <span className="font-bold text-text-primary">{selectedSong.bpm}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Music size={16} className="text-primary" />
                                        <span className="text-text-secondary">Tonalidad:</span>
                                        <span className="font-bold text-text-primary">{selectedSong.key}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock size={16} className="text-primary" />
                                        <span className="text-text-secondary">Duración:</span>
                                        <span className="font-bold text-text-primary">{selectedSong.duration}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Structure Timeline */}
                    <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                        <div className="flex items-center gap-2 mb-4">
                            <Layers size={20} className="text-primary" />
                            <h3 className="text-lg font-semibold text-text-primary">Estructura</h3>
                        </div>

                        {/* Visual Timeline */}
                        <div className="flex h-12 rounded-lg overflow-hidden mb-4">
                            {selectedSong.sections.map((section, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ delay: i * 0.1 }}
                                    className={`${section.color} flex items-center justify-center relative group cursor-pointer`}
                                    style={{ width: `${(section.duration / totalDuration) * 100}%` }}
                                    title={`${section.name}: ${section.duration}s`}
                                >
                                    <span className="text-xs text-white font-medium truncate px-1 opacity-0 group-hover:opacity-100 transition">
                                        {section.name}
                                    </span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap gap-3">
                            {[...new Set(selectedSong.sections.map(s => s.name))].map((name, i) => {
                                const section = selectedSong.sections.find(s => s.name === name)
                                return (
                                    <div key={i} className="flex items-center gap-2 text-sm">
                                        <div className={`w-3 h-3 rounded ${section.color}`} />
                                        <span className="text-text-secondary">{name}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Two Column Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Audio Features */}
                        <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                            <div className="flex items-center gap-2 mb-4">
                                <BarChart2 size={20} className="text-primary" />
                                <h3 className="text-lg font-semibold text-text-primary">Características</h3>
                            </div>

                            <div className="space-y-4">
                                {[
                                    { label: 'Energía', value: selectedSong.energy, color: 'from-orange-500 to-red-500' },
                                    { label: 'Bailabilidad', value: selectedSong.danceability, color: 'from-green-500 to-emerald-500' },
                                    { label: 'Positividad', value: selectedSong.valence, color: 'from-blue-500 to-purple-500' }
                                ].map((feature, i) => (
                                    <div key={i}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-text-secondary">{feature.label}</span>
                                            <span className="font-bold text-text-primary">{feature.value}%</span>
                                        </div>
                                        <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${feature.value}%` }}
                                                transition={{ delay: 0.5, duration: 0.5 }}
                                                className={`h-full bg-gradient-to-r ${feature.color} rounded-full`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Chords */}
                            <div className="mt-6">
                                <h4 className="text-sm text-text-secondary mb-2">Progresión Principal</h4>
                                <div className="flex gap-2">
                                    {selectedSong.chords.map((chord, i) => (
                                        <span
                                            key={i}
                                            className="px-4 py-2 bg-primary/20 text-primary rounded-lg font-mono font-bold"
                                        >
                                            {chord}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Production Insights */}
                        <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                            <div className="flex items-center gap-2 mb-4">
                                <Volume2 size={20} className="text-primary" />
                                <h3 className="text-lg font-semibold text-text-primary">Producción</h3>
                            </div>

                            <div className="space-y-3">
                                {selectedSong.insights.map((insight, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.5 + i * 0.1 }}
                                        className="flex items-start gap-3 p-3 bg-background rounded-lg"
                                    >
                                        <ChevronRight size={16} className="text-primary mt-0.5 shrink-0" />
                                        <p className="text-sm text-text-primary">{insight}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Empty State */}
            {!selectedSong && !isAnalyzing && (
                <div className="bg-surface rounded-xl p-12 shadow-card border border-border text-center">
                    <Music size={48} className="mx-auto text-text-secondary opacity-50 mb-4" />
                    <h3 className="text-lg font-semibold text-text-primary mb-2">
                        Deconstruye cualquier canción
                    </h3>
                    <p className="text-text-secondary max-w-md mx-auto">
                        Ingresa el nombre de una canción para ver su estructura, BPM,
                        tonalidad, progresión de acordes y tips de producción.
                    </p>
                </div>
            )}
        </div>
    )
}
