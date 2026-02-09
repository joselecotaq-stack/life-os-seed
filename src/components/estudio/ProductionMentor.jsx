import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Headphones, Sliders, Volume2, Mic,
    RotateCcw, Bookmark, BookmarkCheck, Trash2
} from 'lucide-react'
import { sendMessage, formatMessages } from '../../lib/aiService'
import { useChatPersistence } from '../../lib/usePersistence'

const INITIAL_MESSAGE = {
    id: 1,
    role: 'assistant',
    content: '¡Hola! Soy tu mentor de producción musical. Puedo ayudarte con:\n\n• Logic Pro X / Ableton / FL Studio\n• Mezcla y EQ\n• Compresión y dinámica\n• Mastering\n• Diseño de sonido\n\n¿Qué estás produciendo hoy?'
}

export default function ProductionMentor() {
    const { messages, setMessages, addMessage, clearConversation, isLoading } = useChatPersistence('productionMentor', INITIAL_MESSAGE)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [savedTips, setSavedTips] = useState([]) // Todo: useSavedTips
    const messagesEndRef = useRef(null)

    const categories = [
        { id: 'logic', label: 'Logic Pro', icon: '🎛️' },
        { id: 'eq', label: 'EQ', icon: '📊' },
        { id: 'compression', label: 'Compresión', icon: '📈' },
        { id: 'mastering', label: 'Mastering', icon: '🎚️' },
        { id: 'mixing', label: 'Mezcla', icon: '🎧' }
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
            const aiResponse = await sendMessage(formattedMessages, 'productionMentor')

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

    const handleCategoryClick = (category) => {
        setInput(`Dame tips sobre ${category.label}`)
    }

    const toggleSaveTip = (messageId) => {
        setSavedTips(prev =>
            prev.includes(messageId)
                ? prev.filter(id => id !== messageId)
                : [...prev, messageId]
        )
    }

    return (
        <div className="flex flex-col h-full bg-surface rounded-xl shadow-card border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-orange-500/10 to-red-500/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                        <Headphones size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-text-primary">Mentor de Producción</h2>
                        <p className="text-xs text-text-secondary">Tips de mezcla, mastering y DAWs</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([messages[0]])}
                    className="p-2 hover:bg-surface-hover rounded-lg transition"
                >
                    <RotateCcw size={18} className="text-text-secondary" />
                </button>
            </div>

            {/* Categories */}
            <div className="p-3 border-b border-border overflow-x-auto">
                <div className="flex gap-2">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => handleCategoryClick(cat)}
                            className="flex items-center gap-2 px-3 py-2 bg-background rounded-lg hover:bg-surface-hover transition whitespace-nowrap text-sm"
                        >
                            <span>{cat.icon}</span>
                            <span className="text-text-secondary">{cat.label}</span>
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

                                {/* Save button for AI messages */}
                                {message.role === 'assistant' && message.id !== 1 && (
                                    <button
                                        onClick={() => toggleSaveTip(message.id)}
                                        className="absolute -right-10 top-2 p-1.5 opacity-0 group-hover:opacity-100 transition hover:bg-surface-hover rounded-lg"
                                        title={savedTips.includes(message.id) ? 'Guardado' : 'Guardar tip'}
                                    >
                                        {savedTips.includes(message.id) ? (
                                            <BookmarkCheck size={16} className="text-primary" />
                                        ) : (
                                            <Bookmark size={16} className="text-text-secondary" />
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
                        placeholder="Pregunta sobre producción..."
                        className="flex-1 p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-primary outline-none"
                        rows={1}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-3 bg-primary text-background rounded-xl hover:opacity-90 transition disabled:opacity-50"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    )
}
