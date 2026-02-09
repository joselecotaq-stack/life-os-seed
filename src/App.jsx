import React, { useState } from 'react'
import Sidebar from './components/navigation/Sidebar'
import BottomNav from './components/navigation/BottomNav'
import Kanban from './components/Kanban'
import MoodPillCard from './components/health/MoodPillCard'
import SleepPillCard from './components/health/SleepPillCard'
import HabitPillCard from './components/health/HabitPillCard'
import StressPillCard from './components/health/StressPillCard'

// NEW IMPORTS - PASO 6.2
import Tabs from './components/ui/Tabs'
import HealthOverview from './components/health/HealthOverview'
import ExerciseTab from './components/health/ExerciseTab'
import BreakReminder from './components/health/BreakReminder'
import NutritionTab from './components/health/NutritionTab'

// Projects
import ProjectsOverview from './components/projects/ProjectsOverview'
import ProjectsCalendar from './components/projects/ProjectsCalendar'
import ProjectsAgenda from './components/projects/ProjectsAgenda'
import ProjectsGantt from './components/projects/ProjectsGantt'

// Estudio
import EstudioOverview from './components/estudio/EstudioOverview'
import CompositionMentor from './components/estudio/CompositionMentor'
import TrendHunter from './components/estudio/TrendHunter'
import SongDeconstructor from './components/estudio/SongDeconstructor'
import ProductionMentor from './components/estudio/ProductionMentor'
import SunoExpert from './components/estudio/SunoExpert'

// Content
import ContentOverview from './components/content/ContentOverview'
import PsychologyContentCreator from './components/content/PsychologyContentCreator'
import MusicContentCreator from './components/content/MusicContentCreator'
import DigitalProductsCreator from './components/content/DigitalProductsCreator'

// Desarrollo Personal
import DesarrolloOverview from './components/desarrollo/DesarrolloOverview'
import ChamanGuide from './components/desarrollo/ChamanGuide'
import JournalingPractice from './components/desarrollo/JournalingPractice'
import ConsejoGuerra from './components/desarrollo/ConsejoGuerra'

// Central
import CentralDashboard from './components/central/CentralDashboard'
import DailyInsights from './components/central/DailyInsights'
import GlobalGantt from './components/central/GlobalGantt'

// Modals
import Modal from './components/ui/Modal'
import MoodDetail from './components/health/details/MoodDetail'
import SleepDetail from './components/health/details/SleepDetail'
import HabitDetail from './components/health/details/HabitDetail'
import StressDetail from './components/health/details/StressDetail'


function App() {
    const [currentRoom, setCurrentRoom] = useState('central')
    const [activeModal, setActiveModal] = useState(null)
    const [activeHealthTab, setActiveHealthTab] = useState('overview') // NEW - PASO 6.3
    const [activeProjectsTab, setActiveProjectsTab] = useState('overview')
    const [activeEstudioTab, setActiveEstudioTab] = useState('overview')
    const [activeContenidoTab, setActiveContenidoTab] = useState('overview')
    const [activeDesarrolloTab, setActiveDesarrolloTab] = useState('overview')
    const [activeCentralTab, setActiveCentralTab] = useState('dashboard')

    const openModal = (type) => {
        setActiveModal(type)
    }

    const closeModal = () => {
        setActiveModal(null)
    }

    const renderContent = () => {
        switch (currentRoom) {
            case 'central':
                const centralTabs = [
                    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
                    { id: 'insights', label: 'Insights', icon: '✨' },
                    { id: 'roadmap', label: 'Roadmap', icon: '🗺️' }
                ]

                return (
                    <section className="h-full flex flex-col">
                        <h1 className="text-3xl font-garamond font-bold mb-6 text-text-primary">Centro de Comando</h1>

                        <Tabs
                            tabs={centralTabs}
                            activeTab={activeCentralTab}
                            onTabChange={setActiveCentralTab}
                        />

                        <div className="flex-1 mt-6 overflow-y-auto">
                            {activeCentralTab === 'dashboard' && (
                                <CentralDashboard onNavigate={setCurrentRoom} />
                            )}

                            {activeCentralTab === 'insights' && (
                                <DailyInsights />
                            )}

                            {activeCentralTab === 'roadmap' && (
                                <GlobalGantt />
                            )}
                        </div>
                    </section>
                )
            case 'proyectos':
                const projectTabs = [
                    { id: 'overview', label: 'Overview', icon: '📊' },
                    { id: 'kanban', label: 'Kanban', icon: '📋' },
                    { id: 'agenda', label: 'Agenda', icon: '📅' },
                    { id: 'calendar', label: 'Calendario', icon: '🗓️' },
                    { id: 'gantt', label: 'Gantt', icon: '📈' }
                ]

                return (
                    <section className="h-full flex flex-col">
                        <h1 className="text-3xl font-garamond font-bold mb-6 text-text-primary">Proyectos & Tareas</h1>

                        <Tabs
                            tabs={projectTabs}
                            activeTab={activeProjectsTab}
                            onTabChange={setActiveProjectsTab}
                        />

                        <div className="flex-1 mt-6 overflow-y-auto">
                            {activeProjectsTab === 'overview' && (
                                <ProjectsOverview userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeProjectsTab === 'kanban' && (
                                <Kanban />
                            )}

                            {activeProjectsTab === 'agenda' && (
                                <ProjectsAgenda userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeProjectsTab === 'calendar' && (
                                <ProjectsCalendar userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeProjectsTab === 'gantt' && (
                                <ProjectsGantt userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}
                        </div>
                    </section>
                )

            // MODIFIED CASE 'SALUD' - PASO 6.4
            case 'salud':
                const healthTabs = [
                    { id: 'overview', label: 'Overview', icon: '📊' },
                    { id: 'trackers', label: 'Trackers', icon: '📈' },
                    { id: 'exercise', label: 'Ejercicio', icon: '💪' },
                    { id: 'nutrition', label: 'Nutrición', icon: '🍽️' }
                ]

                return (
                    <section className="h-full flex flex-col">
                        <h1 className="text-3xl font-garamond font-bold mb-6 text-text-primary">
                            Salud & Bienestar
                        </h1>

                        <Tabs
                            tabs={healthTabs}
                            activeTab={activeHealthTab}
                            onTabChange={setActiveHealthTab}
                        />

                        <div className="flex-1 overflow-auto">
                            {activeHealthTab === 'overview' && (
                                <HealthOverview userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeHealthTab === 'trackers' && (
                                <div className="health-trackers-grid">
                                    <MoodPillCard openModal={() => openModal('mood')} />
                                    <SleepPillCard openModal={() => openModal('sleep')} />
                                    <HabitPillCard openModal={() => openModal('habit')} />
                                    <StressPillCard openModal={() => openModal('stress')} />
                                </div>
                            )}

                            {activeHealthTab === 'exercise' && (
                                <ExerciseTab userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeHealthTab === 'nutrition' && (
                                <NutritionTab userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}
                        </div>
                    </section>
                )

            case 'estudio':
                const estudioTabs = [
                    { id: 'overview', label: 'Overview', icon: '🎵' },
                    { id: 'composition', label: 'Composición', icon: '🎼' },
                    { id: 'trends', label: 'Tendencias', icon: '📈' },
                    { id: 'deconstructor', label: 'Deconstructor', icon: '🔍' },
                    { id: 'production', label: 'Producción', icon: '🎚️' },
                    { id: 'suno', label: 'Suno AI', icon: '✨' }
                ]

                return (
                    <section className="h-full flex flex-col">
                        <h1 className="text-3xl font-garamond font-bold mb-6 text-text-primary">
                            Estudio Musical
                        </h1>

                        <Tabs
                            tabs={estudioTabs}
                            activeTab={activeEstudioTab}
                            onTabChange={setActiveEstudioTab}
                        />

                        <div className="flex-1 mt-6 overflow-y-auto">
                            {activeEstudioTab === 'overview' && (
                                <EstudioOverview userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeEstudioTab === 'composition' && (
                                <CompositionMentor />
                            )}

                            {activeEstudioTab === 'trends' && (
                                <TrendHunter />
                            )}

                            {activeEstudioTab === 'deconstructor' && (
                                <SongDeconstructor />
                            )}

                            {activeEstudioTab === 'production' && (
                                <ProductionMentor />
                            )}

                            {activeEstudioTab === 'suno' && (
                                <SunoExpert />
                            )}
                        </div>
                    </section>
                )
            case 'contenido':
                const contenidoTabs = [
                    { id: 'overview', label: 'Overview', icon: '📊' },
                    { id: 'psychology', label: 'Psicología', icon: '🧠' },
                    { id: 'music', label: 'Musical', icon: '🎵' },
                    { id: 'products', label: 'Productos', icon: '📦' }
                ]

                return (
                    <section className="h-full flex flex-col">
                        <h1 className="text-3xl font-garamond font-bold mb-6 text-text-primary">Creador de Contenido</h1>

                        <Tabs
                            tabs={contenidoTabs}
                            activeTab={activeContenidoTab}
                            onTabChange={setActiveContenidoTab}
                        />

                        <div className="flex-1 mt-6 overflow-y-auto">
                            {activeContenidoTab === 'overview' && (
                                <ContentOverview userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeContenidoTab === 'psychology' && (
                                <PsychologyContentCreator />
                            )}

                            {activeContenidoTab === 'music' && (
                                <MusicContentCreator />
                            )}

                            {activeContenidoTab === 'products' && (
                                <DigitalProductsCreator />
                            )}
                        </div>
                    </section>
                )
            case 'desarrollo':
                const desarrolloTabs = [
                    { id: 'overview', label: 'Overview', icon: '🎯' },
                    { id: 'chaman', label: 'Chamán', icon: '🔥' },
                    { id: 'journal', label: 'Journaling', icon: '📖' },
                    { id: 'consejo', label: 'Consejo', icon: '⚔️' }
                ]

                return (
                    <section className="h-full flex flex-col">
                        <h1 className="text-3xl font-garamond font-bold mb-6 text-text-primary">Desarrollo Personal</h1>

                        <Tabs
                            tabs={desarrolloTabs}
                            activeTab={activeDesarrolloTab}
                            onTabChange={setActiveDesarrolloTab}
                        />

                        <div className="flex-1 mt-6 overflow-y-auto">
                            {activeDesarrolloTab === 'overview' && (
                                <DesarrolloOverview userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
                            )}

                            {activeDesarrolloTab === 'chaman' && (
                                <ChamanGuide />
                            )}

                            {activeDesarrolloTab === 'journal' && (
                                <JournalingPractice />
                            )}

                            {activeDesarrolloTab === 'consejo' && (
                                <ConsejoGuerra />
                            )}
                        </div>
                    </section>
                )
            default:
                return null
        }
    }

    return (
        <div className="h-screen bg-background font-inter text-text-primary flex flex-col md:flex-row">
            <BreakReminder userId="33cd079b-fec6-451a-af8d-a82dd060832c" />
            <Sidebar currentRoom={currentRoom} onNavigate={setCurrentRoom} />

            {/* Main Content Area */}
            <main className="flex-1 p-4 md:p-8 md:ml-[240px] pb-[80px] md:pb-8 min-h-screen">
                <div className="max-w-[1600px] mx-auto h-full flex flex-col">
                    {renderContent()}
                </div>
            </main>

            <BottomNav currentRoom={currentRoom} onNavigate={setCurrentRoom} />

            {/* Global Modal Manager */}
            <Modal
                isOpen={!!activeModal}
                onClose={closeModal}
                title={
                    activeModal === 'mood' ? 'Monitor de Ánimo' :
                        activeModal === 'sleep' ? 'Monitor de Sueño' :
                            activeModal === 'habit' ? 'Hábitos & Rutinas' :
                                activeModal === 'stress' ? 'Niveles de Estrés' : ''
                }
            >
                {activeModal === 'mood' && <MoodDetail />}
                {activeModal === 'sleep' && <SleepDetail />}
                {activeModal === 'habit' && <HabitDetail />}
                {activeModal === 'stress' && <StressDetail />}
            </Modal>
        </div>
    )
}

function PlaceholderRoom({ title, text, button }) {
    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
            <h1 className="text-4xl font-garamond font-bold text-text-primary">{title}</h1>
            <p className="text-text-secondary text-lg">{text}</p>
            {button && (
                <button disabled className="mt-4 px-6 py-3 rounded-lg bg-surface text-text-secondary cursor-not-allowed font-medium shadow-card border border-border">
                    {button}
                </button>
            )}
        </div>
    )
}

export default App
