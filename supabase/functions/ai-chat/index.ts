// AI Chat Edge Function - Multi-Provider (Groq + Gemini)
// Routes requests to the optimal provider based on persona

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

Deno.serve(async (req: Request) => {
    // Handle CORS
    if (req.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            }
        })
    }

    try {
        const { messages, provider, model, systemPrompt } = await req.json()

        let content: string

        if (provider === 'groq') {
            content = await callGroq(messages, model, systemPrompt)
        } else if (provider === 'gemini') {
            content = await callGemini(messages, model, systemPrompt)
        } else {
            throw new Error(`Unknown provider: ${provider}`)
        }

        return new Response(
            JSON.stringify({ content }),
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                }
            }
        )

    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error('AI Chat Error:', errorMessage)

        return new Response(
            JSON.stringify({ error: errorMessage }),
            {
                status: 500,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                }
            }
        )
    }
})

/**
 * Call Groq API (OpenAI-compatible)
 */
async function callGroq(
    messages: Array<{ role: string; content: string }>,
    model: string,
    systemPrompt: string
): Promise<string> {
    const apiKey = Deno.env.get('GROQ_API_KEY')

    if (!apiKey) {
        throw new Error('GROQ_API_KEY not configured')
    }

    const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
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
async function callGemini(
    messages: Array<{ role: string; content: string }>,
    model: string,
    systemPrompt: string
): Promise<string> {
    const apiKey = Deno.env.get('GEMINI_API_KEY')

    if (!apiKey) {
        throw new Error('GEMINI_API_KEY not configured')
    }

    // Convert messages to Gemini format
    const contents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }))

    const response = await fetch(
        `${GEMINI_API_URL}/${model}:generateContent?key=${apiKey}`,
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
