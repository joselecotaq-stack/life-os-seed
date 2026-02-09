// Hook for persisting chat conversations with Supabase
import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'

const USER_ID = '33cd079b-fec6-451a-af8d-a82dd060832c'

/**
 * Hook for managing persistent chat conversations
 * @param {string} personaId - The AI persona identifier
 * @param {object} initialMessage - The initial greeting message
 */
export function useChatPersistence(personaId, initialMessage) {
    const [messages, setMessages] = useState([initialMessage])
    const [conversationId, setConversationId] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    // Load existing conversation on mount
    useEffect(() => {
        loadConversation()
    }, [personaId])

    const loadConversation = async () => {
        try {
            const { data, error } = await supabase
                .from('chat_conversations')
                .select('*')
                .eq('user_id', USER_ID)
                .eq('persona_id', personaId)
                .order('updated_at', { ascending: false })
                .limit(1)
                .single()

            if (error && error.code !== 'PGRST116') {
                // PGRST116 = no rows returned, which is fine for new conversations
                console.error('Error loading conversation:', error)
            }

            if (data && data.messages?.length > 0) {
                setMessages(data.messages)
                setConversationId(data.id)
            }
        } catch (err) {
            console.error('Failed to load conversation:', err)
        } finally {
            setIsLoading(false)
        }
    }

    // Save messages to Supabase
    const saveMessages = useCallback(async (newMessages) => {
        try {
            if (conversationId) {
                // Update existing conversation
                await supabase
                    .from('chat_conversations')
                    .update({
                        messages: newMessages,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', conversationId)
            } else {
                // Create new conversation
                const { data, error } = await supabase
                    .from('chat_conversations')
                    .insert({
                        user_id: USER_ID,
                        persona_id: personaId,
                        messages: newMessages
                    })
                    .select()
                    .single()

                if (data) {
                    setConversationId(data.id)
                }
                if (error) throw error
            }
        } catch (err) {
            console.error('Failed to save conversation:', err)
        }
    }, [conversationId, personaId])

    // Add a message and persist
    const addMessage = useCallback((message) => {
        setMessages(prev => {
            const updated = [...prev, message]
            saveMessages(updated)
            return updated
        })
    }, [saveMessages])

    // Add multiple messages at once
    const addMessages = useCallback((newMessages) => {
        setMessages(prev => {
            const updated = [...prev, ...newMessages]
            saveMessages(updated)
            return updated
        })
    }, [saveMessages])

    // Clear conversation
    const clearConversation = useCallback(async () => {
        if (conversationId) {
            await supabase
                .from('chat_conversations')
                .delete()
                .eq('id', conversationId)
        }
        setMessages([initialMessage])
        setConversationId(null)
    }, [conversationId, initialMessage])

    return {
        messages,
        setMessages: (newMessages) => {
            setMessages(newMessages)
            saveMessages(newMessages)
        },
        addMessage,
        addMessages,
        clearConversation,
        isLoading,
        conversationId
    }
}

/**
 * Hook for managing saved tips
 * @param {string} personaId - The AI persona identifier
 */
export function useSavedTips(personaId) {
    const [tips, setTips] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        loadTips()
    }, [personaId])

    const loadTips = async () => {
        try {
            const { data, error } = await supabase
                .from('saved_tips')
                .select('*')
                .eq('user_id', USER_ID)
                .eq('persona_id', personaId)
                .order('created_at', { ascending: false })

            if (error) throw error
            setTips(data || [])
        } catch (err) {
            console.error('Failed to load tips:', err)
        } finally {
            setIsLoading(false)
        }
    }

    const saveTip = async (content, category = null) => {
        try {
            const { data, error } = await supabase
                .from('saved_tips')
                .insert({
                    user_id: USER_ID,
                    persona_id: personaId,
                    content,
                    category
                })
                .select()
                .single()

            if (error) throw error
            setTips(prev => [data, ...prev])
            return data
        } catch (err) {
            console.error('Failed to save tip:', err)
            return null
        }
    }

    const deleteTip = async (tipId) => {
        try {
            await supabase
                .from('saved_tips')
                .delete()
                .eq('id', tipId)

            setTips(prev => prev.filter(t => t.id !== tipId))
        } catch (err) {
            console.error('Failed to delete tip:', err)
        }
    }

    return {
        tips,
        saveTip,
        deleteTip,
        isLoading,
        refresh: loadTips
    }
}

/**
 * Hook for managing journal entries
 */
export function useJournal() {
    const [entries, setEntries] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        loadEntries()
    }, [])

    const loadEntries = async () => {
        try {
            const { data, error } = await supabase
                .from('journal_entries')
                .select('*')
                .eq('user_id', USER_ID)
                .order('created_at', { ascending: false })
                .limit(50)

            if (error) throw error
            setEntries(data || [])
        } catch (err) {
            console.error('Failed to load journal entries:', err)
        } finally {
            setIsLoading(false)
        }
    }

    const saveEntry = async ({ title, content, entryType = 'daily', mood = null, tags = [] }) => {
        try {
            const { data, error } = await supabase
                .from('journal_entries')
                .insert({
                    user_id: USER_ID,
                    entry_type: entryType,
                    title,
                    content,
                    mood,
                    tags
                })
                .select()
                .single()

            if (error) throw error
            setEntries(prev => [data, ...prev])
            return data
        } catch (err) {
            console.error('Failed to save journal entry:', err)
            return null
        }
    }

    const updateEntry = async (entryId, updates) => {
        try {
            const { data, error } = await supabase
                .from('journal_entries')
                .update({ ...updates, updated_at: new Date().toISOString() })
                .eq('id', entryId)
                .select()
                .single()

            if (error) throw error
            setEntries(prev => prev.map(e => e.id === entryId ? data : e))
            return data
        } catch (err) {
            console.error('Failed to update journal entry:', err)
            return null
        }
    }

    const deleteEntry = async (entryId) => {
        try {
            await supabase
                .from('journal_entries')
                .delete()
                .eq('id', entryId)

            setEntries(prev => prev.filter(e => e.id !== entryId))
        } catch (err) {
            console.error('Failed to delete journal entry:', err)
        }
    }

    return {
        entries,
        saveEntry,
        updateEntry,
        deleteEntry,
        isLoading,
        refresh: loadEntries
    }
}
