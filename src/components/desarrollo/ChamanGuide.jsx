import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Flame, Moon, Star, Eye,
    RotateCcw, Sparkles, Sun, Trash2
} from 'lucide-react'
import { sendMessage, formatMessages } from '../../lib/aiService'
import { useChatPersistence } from '../../lib/usePersistence'

const INITIAL_MESSAGE = {
    id: 1,
    role: 'assistant',
    content: '🔥 Bienvenido, caminante.\n\nSoy tu guía en el viaje interior. Puedo ayudarte a explorar:\n\n• Tu sombra y los aspectos ocultos de tu psique\n• Los arquetipos que habitan en ti\n• El significado de tus sueños\n• Rituales para momentos de transición\n\n¿Qué misterio deseas explorar hoy?'
}

export default function ChamanGuide() {
    const { messages, setMessages, addMessage, clearConversation, isLoading } = useChatPersistence('chaman', INITIAL_MESSAGE)
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const messagesEndRef = useRef(null)

    const wisdomCards = [
        { id: 'shadow', icon: Moon, label: 'Trabajo de Sombra', color: 'from-purple-600 to-indigo-700' },
        { id: 'archetype', icon: Star, label: 'Arquetipos', color: 'from-blue-600 to-cyan-600' },
        { id: 'dreams', icon: Eye, label: 'Sueños', color: 'from-indigo-600 to-purple-700' },
        { id: 'ritual', icon: Flame, label: 'Rituales', color: 'from-orange-500 to-red-600' }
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
            const aiResponse = await sendMessage(formattedMessages, 'chaman')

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
                content: 'Los espíritus no responden en este momento. Por favor intenta de nuevo.'
            }
            addMessage(errorMessage)
        } finally {
            setIsTyping(false)
        }
    }

    const handleCardClick = (card) => {
        setInput(`Quiero explorar ${card.label}`)
    }

    return (
        <div className="flex flex-col h-full bg-gradient-to-br from-gray-900/90 to-purple-900/30 rounded-xl shadow-card border border-purple-500/20 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-purple-500/20 flex items-center justify-between bg-gradient-to-r from-purple-900/50 to-indigo-900/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-orange-500 rounded-full flex items-center justify-center">
                        <Flame size={20} className="text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-text-primary">El Chamán</h2>
                        <p className="text-xs text-purple-300">Guía del viaje interior</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([messages[0]])}
                    className="p-2 hover:bg-purple-500/20 rounded-lg transition"
                >
                    <RotateCcw size={18} className="text-purple-300" />
                </button>
            </div>

            {/* Wisdom Cards */}
            <div className="p-3 border-b border-purple-500/20 overflow-x-auto">
                <div className="flex gap-2">
                    {wisdomCards.map(card => (
                        <button
                            key={card.id}
                            onClick={() => handleCardClick(card)}
                            className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${card.color} rounded-lg hover:opacity-90 transition whitespace-nowrap text-sm text-white font-medium`}
                        >
                            <card.icon size={16} />
                            <span>{card.label}</span>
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
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.role === 'user'
                                ? 'bg-purple-600 text-white'
                                : 'bg-purple-900/50 text-text-primary border border-purple-500/20'
                                }`}>
                                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                                    {message.content}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                        <div className="bg-purple-900/50 rounded-2xl px-4 py-3 border border-purple-500/20">
                            <div className="flex gap-1 items-center">
                                <Sparkles size={14} className="text-purple-400 animate-pulse" />
                                <span className="text-purple-300 text-sm">Consultando los misterios...</span>
                            </div>
                        </div>
                    </motion.div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-purple-500/20 bg-purple-900/20">
                <div className="flex gap-3">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                        placeholder="Comparte tu pregunta o reflexión..."
                        className="flex-1 p-3 bg-purple-900/50 border border-purple-500/30 rounded-xl text-text-primary placeholder:text-purple-300/50 resize-none focus:ring-2 focus:ring-purple-500 outline-none"
                        rows={2}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="p-3 bg-gradient-to-r from-purple-600 to-orange-500 text-white rounded-xl hover:opacity-90 transition disabled:opacity-50 self-end"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    )
}
