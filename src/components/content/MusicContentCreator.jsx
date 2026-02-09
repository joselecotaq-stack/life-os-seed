import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Music, Video, Mic2, Headphones,
    RotateCcw, Copy, Check, Play, Trash2
} from 'lucide-react'
import { sendMessage, formatMessages } from '../../lib/aiService'
import { useChatPersistence } from '../../lib/usePersistence'

const INITIAL_MESSAGE = {
    id: 1,
    role: 'assistant',
    content: '¡Hola! Soy tu asistente para crear contenido musical. Puedo ayudarte con:\n\n• Scripts de tutoriales\n• Ideas para behind the scenes\n• Breakdowns de canciones\n• Contenido para TikTok/Reels\n\n¿Qué quieres crear hoy?'
}

export default function MusicContentCreator() {
    const { messages, setMessages, addMessage, clearConversation, isLoading } = useChatPersistence('musicContent', INITIAL_MESSAGE)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [copied, setCopied] = useState(null)
    const [selectedFormat, setSelectedFormat] = useState('youtube')
    const messagesEndRef = useRef(null)

    const formats = [
        { id: 'youtube', label: 'YouTube', icon: '🎬', duration: '5-10 min' },
        { id: 'tiktok', label: 'TikTok', icon: '📱', duration: '60s' },
        { id: 'reels', label: 'Reels', icon: '📸', duration: '30-60s' },
        { id: 'shorts', label: 'Shorts', icon: '▶️', duration: '60s' }
    ]

    const contentTypes = [
        { id: 'tutorial', label: 'Tutorial', icon: '🎓' },
        { id: 'bts', label: 'Behind the Scenes', icon: '🎥' },
        { id: 'breakdown', label: 'Song Breakdown', icon: '🔍' },
        { id: 'tips', label: 'Tips Rápidos', icon: '💡' }
    ]

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return

        const format = formats.find(f => f.id === selectedFormat)
        const contextMessage = `[Formato: ${format.label} (${format.duration})] ${input}`

        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: input
        }

        addMessage(userMessage)
        setInput('')
        setIsTyping(true)

        try {
            const allMessages = [...messages.slice(1), { ...userMessage, content: contextMessage }]
            const formattedMessages = formatMessages(allMessages)
            const aiResponse = await sendMessage(formattedMessages, 'musicContent')

            const aiMessage = {
                id: Date.now() + 1,
                role: 'assistant',
                content: aiResponse
            }
            addMessage(aiMessage)
        } catch (error) {
            console.error('AI Error:', error)
            const errorMessage = {
                id: Date.now() + 1,
                role: 'assistant',
                content: 'Lo siento, hubo un error conectando con el servicio. Por favor intenta de nuevo.'
            }
            addMessage(errorMessage)
        } finally {
            setIsTyping(false)
        }
    }

    const handleContentTypeClick = (type) => {
        setInput(`Crea un ${type.label} para `)
    }

    const copyContent = (content, id) => {
        navigator.clipboard.writeText(content)
        setCopied(id)
        setTimeout(() => setCopied(null), 2000)
    }

    return (
        <div className="flex flex-col h-full bg-surface rounded-xl shadow-card border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-pink-500/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                        <Music size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-text-primary">Creador de Contenido - Musical</h2>
                        <p className="text-xs text-text-secondary">Tutoriales, BTS, breakdowns</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([messages[0]])}
                    className="p-2 hover:bg-surface-hover rounded-lg transition"
                >
                    <RotateCcw size={18} className="text-text-secondary" />
                </button>
            </div>

            {/* Format Selection */}
            <div className="p-3 border-b border-border space-y-2">
                <p className="text-xs text-text-secondary mb-2">Formato:</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {formats.map(format => (
                        <button
                            key={format.id}
                            onClick={() => setSelectedFormat(format.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition whitespace-nowrap text-sm ${selectedFormat === format.id
                                ? 'bg-primary text-background'
                                : 'bg-background text-text-secondary hover:bg-surface-hover'
                                }`}
                        >
                            <span>{format.icon}</span>
                            <span>{format.label}</span>
                            <span className="text-xs opacity-70">({format.duration})</span>
                        </button>
                    ))}
                </div>
                <div className="flex gap-2 overflow-x-auto">
                    {contentTypes.map(type => (
                        <button
                            key={type.id}
                            onClick={() => handleContentTypeClick(type)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 text-purple-400 rounded-full text-xs hover:bg-purple-500/20 transition whitespace-nowrap"
                        >
                            <span>{type.icon}</span>
                            <span>{type.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <AnimatePresence>
                    {messages.map(message => (
                        <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 relative group ${message.role === 'user'
                                ? 'bg-primary text-background'
                                : 'bg-background text-text-primary'
                                }`}>
                                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                                    {message.content}
                                </p>

                                {message.role === 'assistant' && message.id !== 1 && (
                                    <button
                                        onClick={() => copyContent(message.content, message.id)}
                                        className="absolute -right-10 top-2 p-1.5 opacity-0 group-hover:opacity-100 transition hover:bg-surface-hover rounded-lg"
                                        title="Copiar"
                                    >
                                        {copied === message.id ? (
                                            <Check size={16} className="text-green-500" />
                                        ) : (
                                            <Copy size={16} className="text-text-secondary" />
                                        )}
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                        <div className="bg-background rounded-2xl px-4 py-3">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" />
                                <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </motion.div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border">
                <div className="flex gap-3">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                        placeholder="Describe el contenido musical que quieres crear..."
                        className="flex-1 p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-primary outline-none"
                        rows={2}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-3 bg-primary text-background rounded-xl hover:opacity-90 transition disabled:opacity-50 self-end"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    )
}
