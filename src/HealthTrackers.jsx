import React, { useState } from 'react'
import MoodPillCard from './MoodPillCard'
import SleepPillCard from './SleepPillCard'
import HabitPillCard from './HabitPillCard'
import StressPillCard from './StressPillCard'

// Importar modales (ajusta las rutas según tu estructura)
import MoodDetail from './MoodDetail'
import SleepDetail from './SleepDetail'
import HabitDetail from './HabitDetail'
import StressDetail from './StressDetail'

export default function HealthTrackers() {
    const [activeModal, setActiveModal] = useState(null)

    return (
        <div className="health-trackers-container">
            <h1 className="text-2xl font-garamond font-bold text-text-primary mb-6">
                Trackers de Salud
            </h1>

            {/* Grid con 4 columnas verticales */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 h-[calc(100vh-200px)]">
                <MoodPillCard openModal={() => setActiveModal('mood')} />
                <SleepPillCard openModal={() => setActiveModal('sleep')} />
                <HabitPillCard openModal={() => setActiveModal('habit')} />
                <StressPillCard openModal={() => setActiveModal('stress')} />
            </div>

            {/* Modales */}
            {activeModal === 'mood' && <MoodDetail onClose={() => setActiveModal(null)} />}
            {activeModal === 'sleep' && <SleepDetail onClose={() => setActiveModal(null)} />}
            {activeModal === 'habit' && <HabitDetail onClose={() => setActiveModal(null)} />}
            {activeModal === 'stress' && <StressDetail onClose={() => setActiveModal(null)} />}
        </div>
    )
}
