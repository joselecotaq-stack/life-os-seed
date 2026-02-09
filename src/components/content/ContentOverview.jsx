import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Video, Mic2, BookOpen, Package, Calendar, TrendingUp,
    Clock, FileText, ArrowRight, Play
} from 'lucide-react'

export default function ContentOverview({ userId }) {
    const [stats] = useState({
        videosPlanned: 5,
        scriptsReady: 2,
        productsInProgress: 3,
        publishedThisMonth: 8
    })

    const quickLinks = [
        { id: 'psychology', icon: BookOpen, label: 'Contenido Psicología', color: 'bg-blue-500', desc: 'Videos y carrousels educativos' },
        { id: 'music', icon: Mic2, label: 'Contenido Musical', color: 'bg-purple-500', desc: 'Tutoriales y behind the scenes' },
        { id: 'products', icon: Package, label: 'Productos Digitales', color: 'bg-green-500', desc: 'Cursos, ebooks, templates' }
    ]

    const recentDrafts = [
        { id: 1, title: 'Cómo superar la ansiedad social', type: 'psychology', status: 'script', platform: 'YouTube' },
        { id: 2, title: 'Mi proceso creativo en Logic Pro', type: 'music', status: 'idea', platform: 'TikTok' },
        { id: 3, title: 'Template pack para productores', type: 'product', status: 'building', platform: 'Gumroad' }
    ]

    const upcomingContent = [
        { id: 1, title: 'Video ansiedad', date: 'Lun 10', status: 'filming' },
        { id: 2, title: 'Reel técnica piano', date: 'Mié 12', status: 'edit' },
        { id: 3, title: 'Lanzamiento curso', date: 'Vie 14', status: 'scheduled' }
    ]

    const getStatusColor = (status) => {
        switch (status) {
            case 'idea': return 'bg-yellow-500/20 text-yellow-400'
            case 'script': return 'bg-blue-500/20 text-blue-400'
            case 'filming': return 'bg-purple-500/20 text-purple-400'
            case 'edit': return 'bg-orange-500/20 text-orange-400'
            case 'scheduled': return 'bg-green-500/20 text-green-400'
            case 'building': return 'bg-pink-500/20 text-pink-400'
            default: return 'bg-gray-500/20 text-gray-400'
        }
    }

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-blue-500">
                            <Video size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.videosPlanned}</p>
                    <p className="text-sm text-text-secondary">Videos planeados</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-green-500">
                            <FileText size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.scriptsReady}</p>
                    <p className="text-sm text-text-secondary">Scripts listos</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-purple-500">
                            <Package size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.productsInProgress}</p>
                    <p className="text-sm text-text-secondary">Productos en curso</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-surface rounded-xl p-5 shadow-card border border-border"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-orange-500">
                            <TrendingUp size={20} className="text-white" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.publishedThisMonth}</p>
                    <p className="text-sm text-text-secondary">Publicados este mes</p>
                </motion.div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {quickLinks.map((link, i) => (
                    <motion.button
                        key={link.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * i }}
                        className="bg-surface rounded-xl p-5 shadow-card border border-border text-left hover:border-primary/50 transition group"
                    >
                        <div className={`w-12 h-12 ${link.color} rounded-xl flex items-center justify-center mb-4`}>
                            <link.icon size={24} className="text-white" />
                        </div>
                        <h3 className="font-semibold text-text-primary group-hover:text-primary transition">
                            {link.label}
                        </h3>
                        <p className="text-sm text-text-secondary mt-1">{link.desc}</p>
                        <ArrowRight size={16} className="mt-3 text-text-secondary group-hover:text-primary transition" />
                    </motion.button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Drafts */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">Borradores Recientes</h3>
                    <div className="space-y-3">
                        {recentDrafts.map(draft => (
                            <div key={draft.id} className="flex items-center justify-between p-3 bg-background rounded-lg">
                                <div className="flex-1">
                                    <p className="font-medium text-text-primary text-sm">{draft.title}</p>
                                    <p className="text-xs text-text-secondary">{draft.platform}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(draft.status)}`}>
                                    {draft.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Upcoming Content */}
                <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                    <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <Calendar size={18} />
                        Próximo Contenido
                    </h3>
                    <div className="space-y-3">
                        {upcomingContent.map(item => (
                            <div key={item.id} className="flex items-center gap-4 p-3 bg-background rounded-lg">
                                <div className="text-center">
                                    <p className="text-xs text-text-secondary">{item.date.split(' ')[0]}</p>
                                    <p className="font-bold text-primary">{item.date.split(' ')[1]}</p>
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-text-primary text-sm">{item.title}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(item.status)}`}>
                                    {item.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
