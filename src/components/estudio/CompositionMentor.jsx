import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Music, Lightbulb, BookOpen, PenTool,
    Sparkles, ChevronRight, RotateCcw, Trash2
} from 'lucide-react'
import { sendMessage, formatMessages } from '../../lib/aiService'
import { useChatPersistence } from '../../lib/usePersistence'

const INITIAL_MESSAGE = {
    id: 1,
    role: 'assistant',
    content: '¡Hola! Soy tu mentor de composición. Puedo ayudarte con:\n\n• Estructuras de canciones\n• Progresiones de acordes\n• Melodías y armonías\n• Escritura de letras\n• Ritmos y grooves\n\n¿En qué estás trabajando hoy?'
}

export default function CompositionMentor() {
    const { messages, setMessages, addMessage, clearConversation, isLoading } = useChatPersistence('compositionMentor', INITIAL_MESSAGE)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const messagesEndRef = useRef(null)

    const presets = [
        { id: 'structure', icon: BookOpen, label: 'Estructura verso-coro', prompt: 'Explícame cómo estructurar una canción con verso-coro-puente' },
        { id: 'chords', icon: Music, label: 'Progresión de acordes', prompt: 'Dame una progresión de acordes emotiva en tono menor' },
        { id: 'lyrics', icon: PenTool, label: 'Ayuda con letra', prompt: 'Necesito ayuda para escribir un coro pegadizo sobre superación personal' },
        { id: 'melody', icon: Sparkles, label: 'Ideas de melodía', prompt: 'Dame consejos para crear una melodía memorable' }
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
        const currentInput = input
        setInput('')
        setIsTyping(true)

        try {
            // Get all messages for context (excluding the initial greeting)
            const allMessages = [...messages.slice(1), userMessage]
            const formattedMessages = formatMessages(allMessages)

            // Call real AI
            const aiResponse = await sendMessage(formattedMessages, 'compositionMentor')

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

    const handlePreset = (preset) => {
        setInput(preset.prompt)
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex flex-col h-full bg-surface rounded-xl shadow-card border border-border overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-blue-500/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                        <Music size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-text-primary">Mentor de Composición</h2>
                        <p className="text-xs text-text-secondary">Tu guía para crear música</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([messages[0]])}
                    className="p-2 hover:bg-surface-hover rounded-lg transition"
                    title="Nueva conversación"
                >
                    <RotateCcw size={18} className="text-text-secondary" />
                </button>
            </div>

            {/* Presets */}
            <div className="p-3 border-b border-border overflow-x-auto">
                <div className="flex gap-2">
                    {presets.map(preset => (
                        <button
                            key={preset.id}
                            onClick={() => handlePreset(preset)}
                            className="flex items-center gap-2 px-3 py-2 bg-background rounded-lg hover:bg-surface-hover transition whitespace-nowrap text-sm"
                        >
                            <preset.icon size={14} className="text-primary" />
                            <span className="text-text-secondary">{preset.label}</span>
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
                            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === 'user'
                                ? 'bg-primary text-background'
                                : 'bg-background text-text-primary'
                                }`}>
                                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                                    {message.content}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                    >
                        <div className="bg-background rounded-2xl px-4 py-3">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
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
                        onKeyPress={handleKeyPress}
                        placeholder="Pregunta sobre composición..."
                        className="flex-1 p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-primary outline-none"
                        rows={1}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-3 bg-primary text-background rounded-xl hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    )
}
