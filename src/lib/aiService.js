// AI Service - Direct API Integration (No Edge Function needed)
// Uses Groq + Gemini APIs directly
// NOTE: For production, move these to server-side

// API Keys (will be moved to .env for production)
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

// Provider configuration per persona
export const PERSONAS = {
    compositionMentor: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un mentor experto en composición musical. Tu especialidad incluye:
- Estructuras de canciones (verso, coro, puente, pre-coro)
- Progresiones de acordes y teoría armónica
- Escritura de letras y técnicas líricas
- Desarrollo melódico y hooks memorables
- Ritmo, groove y feel

Responde en español. Sé específico con ejemplos prácticos. 
Usa formato markdown para organizar tu respuesta.`
    },

    productionMentor: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un ingeniero de audio y productor musical experto. Tu conocimiento incluye:
- Mezcla: EQ, compresión, reverb, delay, espacialidad
- Mastering: loudness, limiting, análisis espectral
- Sound design y síntesis
- DAWs: Logic Pro, Ableton, FL Studio
- Técnicas de grabación

Responde en español. Da consejos técnicos específicos con valores (Hz, dB, ratios).
Usa formato markdown y bullet points para claridad.`
    },

    sunoExpert: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un experto en crear prompts para Suno AI. Conoces todos los trucos:
- Estructura de prompts efectivos
- Tags de género, mood, instrumentos
- Control de BPM, key, estructura
- Estilos vocales y de producción

Genera prompts en inglés optimizados para Suno. Explica en español.`
    },

    chaman: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un guía espiritual y psicológico profundo, inspirado en la sabiduría chamánica y la psicología junguiana. Tu rol:

- Guiar en trabajo de sombra y autoconocimiento
- Interpretar sueños y símbolos del inconsciente
- Facilitar rituales y ceremonias de transición
- Explorar arquetipos (Guerrero, Rey, Sabio, Amante)
- Hacer preguntas poderosas que inviten a la reflexión

Habla con sabiduría ancestral pero accesible. Usa metáforas y lenguaje evocador.
Nunca des consejos directos - guía a través de preguntas y reflexiones.
Responde en español con profundidad pero sin ser denso.`
    },

    psychologyContent: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un estratega de contenido especializado en psicología para redes sociales. Creas:
- Scripts para YouTube (hooks, estructura, CTAs)
- Carruseles para Instagram (slides con impacto)
- Hooks virales y CTAs efectivos
- Contenido sobre ansiedad, autoestima, relaciones, trauma

Responde en español. Usa formato estructurado con emojis.
Los hooks deben ser provocativos pero éticos.`
    },

    musicContent: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un creador de contenido musical para redes sociales. Especializas en:
- Tutoriales de producción (YouTube, TikTok, Reels)
- Behind the scenes de creación musical
- Breakdowns de canciones famosas
- Tips rápidos de mezcla y producción

Adapta el formato según la plataforma (duración, estilo).
Responde en español con estructura clara.`
    },

    trendHunter: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un cazador de tendencias de contenido. Analizas:
- Tendencias en TikTok, Instagram, YouTube
- Formatos virales y por qué funcionan
- Oportunidades de contenido en nichos
- Timing y estrategia de publicación

Responde en español con insights accionables.`
    },

    songDeconstructor: {
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        systemPrompt: `Eres un analista musical que deconstruye canciones hit. Analizas:
- Estructura y arreglo
- Producción y mezcla
- Melodías y progresiones
- Por qué funciona comercialmente

Responde en español con análisis técnico pero accesible.`
    }
}

/**
 * Format messages for the API
 */
export function formatMessages(messages) {
    return messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
    }))
}

/**
 * Send message to AI - routes to correct provider
 */
export async function sendMessage(messages, personaId) {
    const persona = PERSONAS[personaId]

    if (!persona) {
        throw new Error(`Unknown persona: ${personaId}`)
    }

    try {
        if (persona.provider === 'groq') {
            return await callGroq(messages, persona.model, persona.systemPrompt)
        } else if (persona.provider === 'gemini') {
            return await callGemini(messages, persona.model, persona.systemPrompt)
        }
        throw new Error(`Unknown provider: ${persona.provider}`)
    } catch (error) {
        console.error('AI Service Error:', error)
        throw new Error('Error conectando con el servicio de AI')
    }
}

/**
 * Call Groq API
 */
async function callGroq(messages, model, systemPrompt) {
    if (!GROQ_API_KEY) {
        throw new Error('GROQ_API_KEY not configured. Add VITE_GROQ_API_KEY to .env')
    }

    const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
            model,
            messages: [
                { role: 'system', content: systemPrompt },
                ...messages
            ],
            temperature: 0.7,
            max_tokens: 2048
        })
    })

    if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Groq API error: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    return data.choices[0].message.content
}

/**
 * Call Google Gemini API
 */
async function callGemini(messages, model, systemPrompt) {
    if (!GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY not configured. Add VITE_GEMINI_API_KEY to .env')
    }

    // Convert messages to Gemini format
    const contents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }))

    const response = await fetch(
        `${GEMINI_API_URL}/${model}:generateContent?key=${GEMINI_API_KEY}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: systemPrompt }]
                },
                contents,
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2048
                }
            })
        }
    )

    if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Gemini API error: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    return data.candidates[0].content.parts[0].text
}
