import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Send, Sword, Crown, BookOpen, Heart,
    RotateCcw, Users, Sparkles
} from 'lucide-react'

export default function ConsejoGuerra() {
    const [challenge, setChallenge] = useState('')
    const [hasSubmitted, setHasSubmitted] = useState(false)
    const [responses, setResponses] = useState([])
    const [isThinking, setIsThinking] = useState(false)
    const [currentArchetype, setCurrentArchetype] = useState(0)

    const archetypes = [
        {
            id: 'warrior',
            name: 'El Guerrero',
            icon: Sword,
            color: 'from-red-600 to-orange-600',
            aspect: 'Acción y Disciplina',
            avatar: '⚔️'
        },
        {
            id: 'king',
            name: 'El Rey',
            icon: Crown,
            color: 'from-yellow-500 to-amber-600',
            aspect: 'Orden y Responsabilidad',
            avatar: '👑'
        },
        {
            id: 'sage',
            name: 'El Sabio',
            icon: BookOpen,
            color: 'from-blue-600 to-indigo-600',
            aspect: 'Sabiduría y Verdad',
            avatar: '📚'
        },
        {
            id: 'lover',
            name: 'El Amante',
            icon: Heart,
            color: 'from-pink-500 to-rose-600',
            aspect: 'Pasión y Conexión',
            avatar: '❤️'
        }
    ]

    const getArchetypeResponse = (archetype, challenge) => {
        switch (archetype.id) {
            case 'warrior':
                return {
                    archetype: archetype,
                    advice: `**Perspectiva del Guerrero:**

Tu desafío: "${challenge.substring(0, 50)}..."

Mi consejo es claro: **Deja de pensar y actúa.**

1. **Define la batalla** - ¿Cuál es exactamente el enemigo? Nombrarlo es el primer paso para vencerlo.

2. **Establece el campo de batalla** - ¿Dónde y cuándo vas a enfrentarlo? Sin fecha y lugar, es solo un sueño.

3. **Acepta el dolor** - El crecimiento duele. La comodidad es el verdadero enemigo.

**Acción inmediata:** En las próximas 24 horas, da el primer paso. No el perfecto, el primero.

*"La disciplina pesa gramos, el arrepentimiento pesa toneladas."*`
                }
            case 'king':
                return {
                    archetype: archetype,
                    advice: `**Perspectiva del Rey:**

Tu desafío: "${challenge.substring(0, 50)}..."

Desde mi trono, veo más allá del problema inmediato.

1. **Perspectiva del Reino** - ¿Cómo afecta esto a toda tu vida, no solo a esta área? Un rey gobierna todo su territorio.

2. **Responsabilidad soberana** - Tú eres el único responsable de tu reino interior. Nadie viene a salvarte.

3. **Decisión firme** - Un buen rey decide y mantiene su palabra. La indecisión mata más reinos que las malas decisiones.

**Tu decreto:** Declara en voz alta qué vas a hacer. Las palabras del rey son ley.

*"El verdadero rey no busca poder sobre otros, sino maestría sobre sí mismo."*`
                }
            case 'sage':
                return {
                    archetype: archetype,
                    advice: `**Perspectiva del Sabio:**

Tu desafío: "${challenge.substring(0, 50)}..."

Antes de actuar, reflexionemos.

1. **La pregunta detrás de la pregunta** - ¿Qué es lo que realmente estás buscando? A menudo, el problema presentado oculta uno más profundo.

2. **Patrones históricos** - ¿Has enfrentado algo similar antes? ¿Qué funcionó y qué no? La sabiduría está en la reflexión.

3. **Múltiples perspectivas** - ¿Has considerado que podrías estar equivocado? El sabio sabe que no sabe.

**Contemplación:** Siéntate en silencio 10 minutos con esta pregunta: "¿Qué me está enseñando este desafío?"

*"El problema no es el problema. El problema es tu actitud hacia el problema."*`
                }
            case 'lover':
                return {
                    archetype: archetype,
                    advice: `**Perspectiva del Amante:**

Tu desafío: "${challenge.substring(0, 50)}..."

Siento la tensión en tus palabras. Vayamos al corazón.

1. **¿Qué deseas realmente?** - No lo que "deberías" querer. Lo que tu corazón anhela. Sé honesto.

2. **¿A quién afecta?** - Todo desafío tiene un componente relacional. ¿Qué vínculos están en juego?

3. **¿Dónde está la pasión?** - Si no sientes nada al respecto, quizás no es tu verdadera batalla. Sigue lo que te hace sentir vivo.

**Conexión:** Habla de esto con alguien que te importe. La vulnerabilidad es fuerza.

*"En el fondo de cada problema hay un deseo de amor no expresado."*`
                }
            default:
                return null
        }
    }

    const handleSubmitChallenge = () => {
        if (!challenge.trim()) return

        setHasSubmitted(true)
        setIsThinking(true)
        setCurrentArchetype(0)
        setResponses([])

        // Simulate each archetype responding one by one
        archetypes.forEach((archetype, index) => {
            setTimeout(() => {
                const response = getArchetypeResponse(archetype, challenge)
                setResponses(prev => [...prev, response])
                setCurrentArchetype(index + 1)

                if (index === archetypes.length - 1) {
                    setIsThinking(false)
                }
            }, 1500 * (index + 1))
        })
    }

    const handleReset = () => {
        setChallenge('')
        setHasSubmitted(false)
        setResponses([])
        setCurrentArchetype(0)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-red-900/30 to-amber-900/30 rounded-xl p-6 border border-red-500/20"
            >
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-amber-600 rounded-xl flex items-center justify-center">
                        <Users size={28} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-text-primary">Consejo de Guerra</h2>
                        <p className="text-sm text-text-secondary">Recibe perspectivas de tus cuatro arquetipos internos</p>
                    </div>
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2">
                    {archetypes.map((arch, i) => (
                        <div
                            key={arch.id}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r ${arch.color} ${responses.length > i ? 'opacity-100' : 'opacity-40'
                                } transition-opacity`}
                        >
                            <span className="text-xl">{arch.avatar}</span>
                            <span className="text-white text-sm font-medium whitespace-nowrap">{arch.name}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Challenge Input */}
            {!hasSubmitted && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface rounded-xl p-6 shadow-card border border-border"
                >
                    <h3 className="font-semibold text-text-primary mb-4">¿Cuál es tu desafío?</h3>
                    <p className="text-sm text-text-secondary mb-4">
                        Describe la situación, decisión o problema que estás enfrentando.
                        El consejo te dará cuatro perspectivas diferentes.
                    </p>

                    <textarea
                        value={challenge}
                        onChange={(e) => setChallenge(e.target.value)}
                        placeholder="Ej: No sé si debería dejar mi trabajo estable para perseguir mi proyecto creativo. Tengo miedo de fracasar pero también de arrepentirme por no intentarlo..."
                        className="w-full p-4 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary resize-none focus:ring-2 focus:ring-primary outline-none"
                        rows={4}
                    />

                    <button
                        onClick={handleSubmitChallenge}
                        disabled={!challenge.trim()}
                        className="w-full mt-4 py-3 bg-gradient-to-r from-red-600 to-amber-600 text-white rounded-xl font-medium hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        <Users size={18} />
                        Convocar al Consejo
                    </button>
                </motion.div>
            )}

            {/* Responses */}
            {hasSubmitted && (
                <div className="space-y-4">
                    {/* Thinking indicator */}
                    {isThinking && currentArchetype < archetypes.length && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="bg-surface rounded-xl p-4 border border-border flex items-center gap-3"
                        >
                            <div className={`w-10 h-10 bg-gradient-to-r ${archetypes[currentArchetype]?.color || 'from-gray-500 to-gray-600'} rounded-full flex items-center justify-center`}>
                                <Sparkles size={18} className="text-white animate-pulse" />
                            </div>
                            <p className="text-text-secondary">
                                {archetypes[currentArchetype]?.name || 'El consejo'} está reflexionando...
                            </p>
                        </motion.div>
                    )}

                    {/* Archetype Responses */}
                    <AnimatePresence>
                        {responses.map((response, i) => (
                            <motion.div
                                key={response.archetype.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`bg-gradient-to-br ${response.archetype.color.replace('from-', 'from-').replace('to-', 'to-')}/10 rounded-xl p-6 border border-${response.archetype.id === 'warrior' ? 'red' : response.archetype.id === 'king' ? 'yellow' : response.archetype.id === 'sage' ? 'blue' : 'pink'}-500/20`}
                                style={{
                                    borderColor: response.archetype.id === 'warrior' ? '#dc262633' :
                                        response.archetype.id === 'king' ? '#eab30833' :
                                            response.archetype.id === 'sage' ? '#3b82f633' : '#ec489933'
                                }}
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`w-12 h-12 bg-gradient-to-r ${response.archetype.color} rounded-full flex items-center justify-center text-2xl`}>
                                        {response.archetype.avatar}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-text-primary">{response.archetype.name}</h4>
                                        <p className="text-xs text-text-secondary">{response.archetype.aspect}</p>
                                    </div>
                                </div>
                                <div className="prose prose-invert prose-sm max-w-none">
                                    <p className="whitespace-pre-wrap text-text-primary leading-relaxed text-sm">
                                        {response.advice}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Reset Button */}
                    {responses.length === 4 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex justify-center pt-4"
                        >
                            <button
                                onClick={handleReset}
                                className="flex items-center gap-2 px-6 py-3 bg-surface hover:bg-surface-hover text-text-primary rounded-xl transition"
                            >
                                <RotateCcw size={18} />
                                Nuevo Desafío
                            </button>
                        </motion.div>
                    )}
                </div>
            )}
        </div>
    )
}
