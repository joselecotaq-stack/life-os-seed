// seed.js - Script para llenar Supabase con datos de ejemplo
import { createClient } from '@supabase/supabase-js'

// ⬇️ REEMPLAZA ESTAS 2 LÍNEAS CON TUS DATOS REALES
const supabaseUrl = 'https://jiohyfvzysvapzsmvcyn.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imppb2h5ZnZ6eXN2YXB6c212Y3luIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDMzNDA3MiwiZXhwIjoyMDg1OTEwMDcyfQ.AMa_N6Lijq85fskGBXDNAKcOFi_tWkqB5VvvlaCHdYw'
// ⬆️ SOLO CAMBIA ESAS 2 LÍNEAS

const userId = '33cd079b-fec6-451a-af8d-a82dd060832c'

const supabase = createClient(supabaseUrl, supabaseKey)

async function seed() {
    console.log('🌱 Iniciando seed...')

    // 1. Profile
    const { error: profileError } = await supabase.from('profiles').upsert({
        user_id: userId,
        display_name: 'Usuario de Prueba',
        locale: 'es-MX',
        timezone: 'America/Mazatlan'
    })
    if (profileError) console.error('Error profile:', profileError)
    else console.log('✅ Profile creado')

    // 2. Proyectos
    const projectIds = {
        lifeOS: '10000000-0000-0000-0000-000000000001',
        album: '10000000-0000-0000-0000-000000000002'
    }

    const { error: projError } = await supabase.from('projects').upsert([
        { id: projectIds.lifeOS, user_id: userId, title: 'Life OS', description: 'Construir mi sistema operativo de vida', status: 'active', color: '#0047AB' },
        { id: projectIds.album, user_id: userId, title: 'Álbum 2026', description: 'Grabar y lanzar 10 canciones', status: 'active', color: '#E07856' }
    ])
    if (projError) console.error('Error proyectos:', projError)
    else console.log('✅ 2 proyectos creados')

    // 3. Tareas
    const { error: tasksError } = await supabase.from('tasks').insert([
        { user_id: userId, project_id: projectIds.lifeOS, title: 'Terminar esquema de DB', description: 'Definir tablas y relaciones finales', status: 'done', priority: 1, position: 0 },
        { user_id: userId, project_id: projectIds.lifeOS, title: 'Diseñar componentes UI', description: 'Pill cards y expanded panels', status: 'in_progress', priority: 2, position: 1 },
        { user_id: userId, project_id: projectIds.album, title: 'Escribir letra de "Caminos"', description: 'Hook + primer verso', status: 'todo', priority: 1, position: 0 }
    ])
    if (tasksError) console.error('Error tareas:', tasksError)
    else console.log('✅ 3 tareas creadas')

    // 4. Mood logs (últimos 7 días)
    const moodData = [
        { log_date: getDate(-6), log_time: '10:00', mood: 'calma', intensity: 7, trigger_tags: ['meditación matutina'], notes: '' },
        { log_date: getDate(-5), log_time: '14:30', mood: 'ansiedad', intensity: 6, trigger_tags: ['deadline cercano'], notes: 'Sentí presión' },
        { log_date: getDate(-4), log_time: '09:15', mood: 'felicidad', intensity: 8, trigger_tags: ['progreso en proyecto'], notes: '' },
        { log_date: getDate(-3), log_time: '16:00', mood: 'aburrimiento', intensity: 4, trigger_tags: ['tarea repetitiva'], notes: '' },
        { log_date: getDate(-2), log_time: '11:00', mood: 'productividad', intensity: 9, trigger_tags: ['flow state'], notes: 'Escribí 3 horas seguidas' },
        { log_date: getDate(-1), log_time: '20:00', mood: 'amor', intensity: 8, trigger_tags: ['conversación profunda'], notes: '' },
        { log_date: getDate(0), log_time: '08:00', mood: 'entusiasmo', intensity: 9, trigger_tags: ['nuevo proyecto'], notes: 'Emocionado por Life OS' }
    ]

    const { error: moodError } = await supabase.from('mood_logs').insert(
        moodData.map(m => ({ user_id: userId, ...m }))
    )
    if (moodError) console.error('Error mood:', moodError)
    else console.log('✅ 7 mood logs creados')

    // 5. Sleep sessions (últimos 5 días)
    const sleepData = [
        { session_date: getDate(-4), start_time: getTimestamp(-4, 1), end_time: getTimestamp(-4, 4.5), quality_score: 65, body_aches: true, awakenings: 1, notes: 'Desperté con dolor de cuello' },
        { session_date: getDate(-4), start_time: getTimestamp(-4, 10), end_time: getTimestamp(-4, 12), quality_score: 70, notes: 'Siesta' },
        { session_date: getDate(-3), start_time: getTimestamp(-3, 0.5), end_time: getTimestamp(-3, 7.75), quality_score: 85, dreams: true, notes: 'Sueño profundo' },
        { session_date: getDate(-2), start_time: getTimestamp(-2, 2), end_time: getTimestamp(-2, 5), quality_score: 60, nightmares: true, awakenings: 2, notes: 'Pesadillas' },
        { session_date: getDate(-1), start_time: getTimestamp(-1, 1.5), end_time: getTimestamp(-1, 8), quality_score: 90, dreams: true, notes: 'Excelente' }
    ]

    const { error: sleepError } = await supabase.from('sleep_sessions').insert(
        sleepData.map(s => ({ user_id: userId, dreams: false, nightmares: false, body_aches: false, awakenings: 0, ...s }))
    )
    if (sleepError) console.error('Error sleep:', sleepError)
    else console.log('✅ 5 sleep sessions creadas')

    // 6. Habit trackers (tus 7 hábitos)
    const habitIds = {
        fumar: '20000000-0000-0000-0000-000000000001',
        harinas: '20000000-0000-0000-0000-000000000002',
        azucar: '20000000-0000-0000-0000-000000000003',
        alcohol: '20000000-0000-0000-0000-000000000004',
        trabajo: '20000000-0000-0000-0000-000000000005',
        aprendizaje: '20000000-0000-0000-0000-000000000006',
        ejercicio: '20000000-0000-0000-0000-000000000007'
    }

    const { error: habitError } = await supabase.from('habit_trackers').upsert([
        { id: habitIds.fumar, user_id: userId, name: 'Sin fumar', description: 'Evitar cigarros', type: 'avoid', goal_frequency: 7, active: true },
        { id: habitIds.harinas, user_id: userId, name: 'Sin harinas', description: 'Evitar pan/tortillas/pasta refinada', type: 'avoid', goal_frequency: 7, active: true },
        { id: habitIds.azucar, user_id: userId, name: 'Sin azúcar', description: 'Evitar azúcares añadidos', type: 'avoid', goal_frequency: 7, active: true },
        { id: habitIds.alcohol, user_id: userId, name: 'Sin alcohol', description: 'Permitido 1 día/semana', type: 'avoid', goal_frequency: 6, active: true },
        { id: habitIds.trabajo, user_id: userId, name: 'Trabajo profundo', description: 'Sesiones de 2h+ sin interrupciones', type: 'build', goal_frequency: 5, active: true },
        { id: habitIds.aprendizaje, user_id: userId, name: 'Aprendizaje', description: 'Leer/estudiar 30min mínimo', type: 'build', goal_frequency: 7, active: true },
        { id: habitIds.ejercicio, user_id: userId, name: 'Ejercicio', description: 'Calistenia', type: 'build', goal_frequency: 3, active: true }
    ])
    if (habitError) console.error('Error hábitos:', habitError)
    else console.log('✅ 7 hábitos creados')

    // 7. Habit logs (últimos 14 días de "Sin fumar" - racha activa)
    const habitLogs = []
    for (let i = 0; i <= 13; i++) {
        habitLogs.push({
            habit_id: habitIds.fumar,
            user_id: userId,
            log_date: getDate(-i),
            completed: true,
            notes: ''
        })
    }

    const { error: habitLogsError } = await supabase.from('habit_logs').upsert(habitLogs)
    if (habitLogsError) console.error('Error habit logs:', habitLogsError)
    else console.log('✅ 14 habit logs creados (racha sin fumar)')

    // 8. Stress logs (últimos 3 días)
    const { error: stressError } = await supabase.from('stress_logs').insert([
        { user_id: userId, log_date: getDate(-2), log_time: '15:00', level: 7, trigger_tags: ['deadline', 'complejidad técnica'], notes: 'Abrumado con RLS' },
        { user_id: userId, log_date: getDate(-1), log_time: '11:30', level: 4, trigger_tags: ['tarea sencilla'], notes: '' },
        { user_id: userId, log_date: getDate(0), log_time: '09:00', level: 3, trigger_tags: [], notes: 'Día tranquilo' }
    ])
    if (stressError) console.error('Error stress:', stressError)
    else console.log('✅ 3 stress logs creados')

    // 9. Compositions (2 canciones)
    const compIds = {
        caminos: '30000000-0000-0000-0000-000000000001',
        sinRetorno: '30000000-0000-0000-0000-000000000002'
    }

    const { error: compError } = await supabase.from('compositions').upsert([
        { id: compIds.caminos, user_id: userId, title: 'Caminos', genre: 'regional mexicano', reference_artists: ['Peso Pluma', 'Natanael Cano'], bpm: 140, key_signature: 'Am', status: 'in_progress' },
        { id: compIds.sinRetorno, user_id: userId, title: 'Sin Retorno', genre: 'rap', reference_artists: ['Residente', 'WOS'], bpm: 90, key_signature: 'Dm', status: 'draft' }
    ])
    if (compError) console.error('Error compositions:', compError)
    else console.log('✅ 2 compositions creadas')

    // 10. Composition versions (versión inicial de "Caminos")
    const { error: versionError } = await supabase.from('composition_versions').insert({
        composition_id: compIds.caminos,
        user_id: userId,
        version_number: 1,
        lyrics_json: {
            intro: ['Caminos que recorro sin mirar atrás'],
            verse1: ['Llevo en la piel cicatrices del ayer', 'Sueños rotos que aprendí a recoger']
        },
        chord_progression: [
            { section: 'intro', chords: ['Am', 'F', 'C', 'G'] },
            { section: 'verse1', chords: ['Am', 'F', 'C', 'G'] }
        ],
        notes: 'Primera versión, hook inicial fuerte'
    })
    if (versionError) console.error('Error versions:', versionError)
    else console.log('✅ 1 composition version creada')

    console.log('\n🎉 Seed completado! Revisa tu Dashboard de Supabase.')
}

// Funciones auxiliares (no tocar)
function getDate(daysOffset) {
    const date = new Date()
    date.setDate(date.getDate() + daysOffset)
    return date.toISOString().split('T')[0]
}

function getTimestamp(daysOffset, hoursOffset) {
    const date = new Date()
    date.setDate(date.getDate() + daysOffset)
    date.setHours(Math.floor(hoursOffset), (hoursOffset % 1) * 60, 0, 0)
    return date.toISOString()
}

seed().catch(console.error)
