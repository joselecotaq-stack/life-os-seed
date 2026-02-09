import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Search, TrendingUp, Users, PlayCircle, ExternalLink,
    Sparkles, Music, BarChart3, Globe
} from 'lucide-react'

export default function TrendHunter() {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedGenre, setSelectedGenre] = useState('all')

    const genres = [
        { id: 'all', label: 'Todos' },
        { id: 'indie', label: 'Indie' },
        { id: 'electronic', label: 'Electrónica' },
        { id: 'hiphop', label: 'Hip-Hop' },
        { id: 'latin', label: 'Latina' },
        { id: 'rock', label: 'Rock' }
    ]

    const emergingArtists = [
        {
            id: 1,
            name: 'Aurora Waves',
            genre: 'Indie Electrónico',
            followers: '45K',
            growth: '+320%',
            description: 'Fusión de sintetizadores analógicos con voces etéreas',
            image: '🎧'
        },
        {
            id: 2,
            name: 'Noche Urbana',
            genre: 'Latin Trap',
            followers: '120K',
            growth: '+180%',
            description: 'Letras introspectivas con beats minimalistas',
            image: '🎤'
        },
        {
            id: 3,
            name: 'Electric Dreams',
            genre: 'Synthwave',
            followers: '78K',
            growth: '+250%',
            description: 'Nostalgia de los 80s con producción moderna',
            image: '🎹'
        },
        {
            id: 4,
            name: 'Folk Moderno',
            genre: 'Indie Folk',
            followers: '32K',
            growth: '+420%',
            description: 'Raíces acústicas con experimentación textural',
            image: '🎸'
        }
    ]

    const trends = [
        { id: 1, title: 'Hyperpop 2.0', description: 'Distorsión extrema con melodías pop', heat: 95 },
        { id: 2, title: 'Ambient Workouts', description: 'Música ambiental para ejercicio consciente', heat: 78 },
        { id: 3, title: 'Latin Jazz Fusion', description: 'Jazz contemporáneo con ritmos latinos', heat: 85 },
        { id: 4, title: 'Lo-Fi House', description: 'House con texturas vintage y samples de vinilo', heat: 72 }
    ]

    return (
        <div className="space-y-6">
            {/* Search Header */}
            <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar artistas, géneros, tendencias..."
                            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none"
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                        {genres.map(genre => (
                            <button
                                key={genre.id}
                                onClick={() => setSelectedGenre(genre.id)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${selectedGenre === genre.id
                                        ? 'bg-primary text-background'
                                        : 'bg-background text-text-secondary hover:bg-surface-hover'
                                    }`}
                            >
                                {genre.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Emerging Artists */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles size={20} className="text-yellow-400" />
                        <h3 className="text-lg font-semibold text-text-primary">
                            Artistas Emergentes
                        </h3>
                    </div>

                    <div className="space-y-4">
                        {emergingArtists.map((artist, i) => (
                            <motion.div
                                key={artist.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex items-start gap-4 p-4 bg-background rounded-lg hover:bg-surface-hover transition cursor-pointer group"
                            >
                                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center text-2xl">
                                    {artist.image}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-text-primary truncate">
                                            {artist.name}
                                        </h4>
                                        <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full">
                                            {artist.growth}
                                        </span>
                                    </div>
                                    <p className="text-sm text-text-secondary">{artist.genre}</p>
                                    <p className="text-xs text-text-secondary mt-1 line-clamp-1">
                                        {artist.description}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center gap-1 text-text-secondary">
                                        <Users size={14} />
                                        <span className="text-sm">{artist.followers}</span>
                                    </div>
                                    <ExternalLink size={16} className="text-text-secondary opacity-0 group-hover:opacity-100 transition mt-2" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Trending Now */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp size={20} className="text-primary" />
                        <h3 className="text-lg font-semibold text-text-primary">
                            Tendencias en Auge
                        </h3>
                    </div>

                    <div className="space-y-4">
                        {trends.map((trend, i) => (
                            <motion.div
                                key={trend.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-4 bg-background rounded-lg"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div>
                                        <h4 className="font-medium text-text-primary">{trend.title}</h4>
                                        <p className="text-sm text-text-secondary">{trend.description}</p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <BarChart3 size={14} className="text-primary" />
                                        <span className="text-sm font-bold text-primary">{trend.heat}%</span>
                                    </div>
                                </div>

                                {/* Heat bar */}
                                <div className="h-2 bg-surface-hover rounded-full overflow-hidden mt-2">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${trend.heat}%` }}
                                        transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                                        className="h-full bg-gradient-to-r from-primary to-orange-500 rounded-full"
                                    />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Global Music Map */}
            <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <Globe size={20} className="text-blue-400" />
                    <h3 className="text-lg font-semibold text-text-primary">
                        Lo Más Sonado por Región
                    </h3>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { region: 'Latinoamérica', genre: 'Reggaetón', icon: '🌎' },
                        { region: 'Europa', genre: 'Tech House', icon: '🌍' },
                        { region: 'Norteamérica', genre: 'Hyperpop', icon: '🌎' },
                        { region: 'Asia', genre: 'K-Pop', icon: '🌏' }
                    ].map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-4 bg-background rounded-lg text-center hover:bg-surface-hover transition cursor-pointer"
                        >
                            <span className="text-3xl mb-2 block">{item.icon}</span>
                            <p className="font-medium text-text-primary">{item.region}</p>
                            <p className="text-sm text-primary">{item.genre}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}
