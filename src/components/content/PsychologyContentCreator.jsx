import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Brain, BookOpen, Lightbulb, MessageSquare,
    RotateCcw, Copy, Check, Sparkles, Trash2
} from 'lucide-react'
import { sendMessage, formatMessages } from '../../lib/aiService'
import { useChatPersistence } from '../../lib/usePersistence'

const INITIAL_MESSAGE = {
    id: 1,
    role: 'assistant',
    content: '¡Hola! Soy tu asistente para crear contenido de psicología. Puedo ayudarte con:\n\n• Scripts para videos de YouTube\n• Carruseles para Instagram\n• Hooks y CTAs efectivos\n• Investigación de temas trending\n\n¿Qué tipo de contenido quieres crear hoy?'
}

export default function PsychologyContentCreator() {
    const { messages, setMessages, addMessage, clearConversation, isLoading } = useChatPersistence('psychologyContent', INITIAL_MESSAGE)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [copied, setCopied] = useState(null)
    const messagesEndRef = useRef(null)

    const presets = [
        { id: 'script', label: 'Script YouTube', icon: '🎬' },
        { id: 'carousel', label: 'Carrusel IG', icon: '📱' },
        { id: 'hook', label: 'Hooks', icon: '🎣' },
        { id: 'cta', label: 'CTAs', icon: '👉' }
    ]

    const topics = [
        'Ansiedad', 'Autoestima', 'Relaciones', 'Productividad',
        'Trauma', 'Mindfulness', 'Hábitos', 'Emociones'
    ]

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMessage = {
            id: Date.now(),
            role: 'user',
            content: input
        }

        addMessage(userMessage)
        setInput('')
        setIsTyping(true)

        try {
            const allMessages = [...messages.slice(1), userMessage]
            const formattedMessages = formatMessages(allMessages)
            const aiResponse = await sendMessage(formattedMessages, 'psychologyContent')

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

    const handlePresetClick = (preset) => {
        setInput(`Crea un ${preset.label} sobre `)
    }

    const handleTopicClick = (topic) => {
        setInput(prev => prev + topic.toLowerCase())
    }

    const copyContent = (content, id) => {
        navigator.clipboard.writeText(content)
        setCopied(id)
        setTimeout(() => setCopied(null), 2000)
    }

    return (
        <div className="flex flex-col h-full bg-surface rounded-xl shadow-card border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-blue-500/10 to-cyan-500/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <Brain size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-text-primary">Creador de Contenido - Psicología</h2>
                        <p className="text-xs text-text-secondary">Scripts, carruseles, hooks y CTAs</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([messages[0]])}
                    className="p-2 hover:bg-surface-hover rounded-lg transition"
                >
                    <RotateCcw size={18} className="text-text-secondary" />
                </button>
            </div>

            {/* Presets & Topics */}
            <div className="p-3 border-b border-border space-y-2">
                <div className="flex gap-2 overflow-x-auto pb-1">
                    {presets.map(preset => (
                        <button
                            key={preset.id}
                            onClick={() => handlePresetClick(preset)}
                            className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition whitespace-nowrap text-sm font-medium"
                        >
                            <span>{preset.icon}</span>
                            <span>{preset.label}</span>
                        </button>
                    ))}
                </div>
                <div className="flex gap-2 overflow-x-auto">
                    {topics.map(topic => (
                        <button
                            key={topic}
                            onClick={() => handleTopicClick(topic)}
                            className="px-3 py-1.5 bg-background rounded-full text-xs text-text-secondary hover:bg-surface-hover transition whitespace-nowrap"
                        >
                            {topic}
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
                        placeholder="Describe el contenido que quieres crear..."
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
