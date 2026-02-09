import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Package, BookOpen, GraduationCap, FileText, Palette,
    Plus, ChevronRight, DollarSign, Users, Clock, Check
} from 'lucide-react'

export default function DigitalProductsCreator() {
    const [selectedType, setSelectedType] = useState(null)
    const [currentStep, setCurrentStep] = useState(0)
    const [productData, setProductData] = useState({
        name: '',
        description: '',
        audience: '',
        modules: [],
        price: ''
    })

    const productTypes = [
        {
            id: 'course',
            label: 'Curso Online',
            icon: GraduationCap,
            color: 'bg-blue-500',
            desc: 'Video lessons + materiales',
            priceRange: '$47 - $497'
        },
        {
            id: 'ebook',
            label: 'eBook / Guía',
            icon: BookOpen,
            color: 'bg-green-500',
            desc: 'PDF descargable',
            priceRange: '$9 - $47'
        },
        {
            id: 'template',
            label: 'Templates',
            icon: FileText,
            color: 'bg-purple-500',
            desc: 'Plantillas reutilizables',
            priceRange: '$19 - $79'
        },
        {
            id: 'preset',
            label: 'Presets / Samples',
            icon: Palette,
            color: 'bg-orange-500',
            desc: 'Recursos creativos',
            priceRange: '$15 - $99'
        }
    ]

    const courseModuleTemplates = [
        { id: 1, title: 'Introducción', lessons: ['Bienvenida', 'Qué vas a aprender', 'Cómo aprovechar el curso'] },
        { id: 2, title: 'Fundamentos', lessons: ['Concepto clave 1', 'Concepto clave 2', 'Ejercicio práctico'] },
        { id: 3, title: 'Nivel Intermedio', lessons: ['Técnica avanzada 1', 'Técnica avanzada 2', 'Caso de estudio'] },
        { id: 4, title: 'Implementación', lessons: ['Plan de acción', 'Recursos adicionales', 'Próximos pasos'] }
    ]

    const ebookTemplates = [
        { id: 1, title: 'Portada + Índice', pages: 3 },
        { id: 2, title: 'Capítulo 1: El Problema', pages: 8 },
        { id: 3, title: 'Capítulo 2: La Solución', pages: 12 },
        { id: 4, title: 'Capítulo 3: Implementación', pages: 10 },
        { id: 5, title: 'Recursos + Cierre', pages: 5 }
    ]

    const pricingTips = {
        course: [
            '💡 Precio bajo ($47-97) para primeros lanzamientos',
            '📈 Incrementa precio conforme añades contenido',
            '🎁 Ofrece bonos para justificar precio premium'
        ],
        ebook: [
            '💡 $9-19 es ideal para lead magnets',
            '📈 $27-47 para guías comprensivas',
            '🎁 Bundle con otros productos'
        ],
        template: [
            '💡 Paquetes venden mejor que unidades',
            '📈 Ofrece versiones basic/pro',
            '🎁 Acceso a actualizaciones gratis'
        ],
        preset: [
            '💡 Bundles de 10-50 presets',
            '📈 Demo antes/después aumenta ventas',
            '🎁 Incluye tutorial de instalación'
        ]
    }

    const handleSelectType = (type) => {
        setSelectedType(type)
        setCurrentStep(1)
    }

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1)
        }
        if (currentStep === 1) {
            setSelectedType(null)
        }
    }

    const renderTypeSelection = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {productTypes.map((type, i) => (
                <motion.button
                    key={type.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => handleSelectType(type)}
                    className="bg-surface rounded-xl p-6 shadow-card border border-border text-left hover:border-primary/50 transition group"
                >
                    <div className={`w-14 h-14 ${type.color} rounded-xl flex items-center justify-center mb-4`}>
                        <type.icon size={28} className="text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-text-primary group-hover:text-primary transition">
                        {type.label}
                    </h3>
                    <p className="text-sm text-text-secondary mt-1">{type.desc}</p>
                    <p className="text-xs text-primary mt-2 font-medium">{type.priceRange}</p>
                </motion.button>
            ))}
        </div>
    )

    const renderProductBuilder = () => {
        if (!selectedType) return null

        return (
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleBack}
                        className="p-2 hover:bg-surface-hover rounded-lg transition"
                    >
                        ←
                    </button>
                    <div className={`w-10 h-10 ${selectedType.color} rounded-xl flex items-center justify-center`}>
                        <selectedType.icon size={20} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-text-primary">{selectedType.label}</h3>
                        <p className="text-xs text-text-secondary">Paso {currentStep} de 3</p>
                    </div>
                </div>

                {/* Progress */}
                <div className="flex gap-2">
                    {[1, 2, 3].map(step => (
                        <div
                            key={step}
                            className={`flex-1 h-2 rounded-full ${step <= currentStep ? 'bg-primary' : 'bg-border'
                                }`}
                        />
                    ))}
                </div>

                {/* Step Content */}
                {currentStep === 1 && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                    >
                        <h4 className="text-lg font-semibold text-text-primary">Información básica</h4>

                        <div>
                            <label className="block text-sm text-text-secondary mb-2">Nombre del producto</label>
                            <input
                                type="text"
                                value={productData.name}
                                onChange={(e) => setProductData({ ...productData, name: e.target.value })}
                                placeholder="Ej: Masterclass de Producción Musical"
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-text-secondary mb-2">Descripción breve</label>
                            <textarea
                                value={productData.description}
                                onChange={(e) => setProductData({ ...productData, description: e.target.value })}
                                placeholder="¿Qué problema resuelve? ¿Qué van a aprender?"
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none resize-none"
                                rows={3}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-text-secondary mb-2">Audiencia objetivo</label>
                            <input
                                type="text"
                                value={productData.audience}
                                onChange={(e) => setProductData({ ...productData, audience: e.target.value })}
                                placeholder="Ej: Productores principiantes que quieren mejorar sus mezclas"
                                className="w-full p-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none"
                            />
                        </div>

                        <button
                            onClick={() => setCurrentStep(2)}
                            disabled={!productData.name}
                            className="w-full py-3 bg-primary text-background rounded-xl font-medium hover:opacity-90 transition disabled:opacity-50"
                        >
                            Continuar
                        </button>
                    </motion.div>
                )}

                {currentStep === 2 && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                    >
                        <h4 className="text-lg font-semibold text-text-primary">
                            {selectedType.id === 'course' ? 'Estructura del curso' :
                                selectedType.id === 'ebook' ? 'Estructura del eBook' :
                                    'Contenido del producto'}
                        </h4>

                        {selectedType.id === 'course' && (
                            <div className="space-y-3">
                                {courseModuleTemplates.map((module, i) => (
                                    <div key={module.id} className="bg-background rounded-xl p-4 border border-border">
                                        <div className="flex items-center justify-between mb-2">
                                            <h5 className="font-medium text-text-primary">
                                                Módulo {i + 1}: {module.title}
                                            </h5>
                                            <span className="text-xs text-text-secondary">{module.lessons.length} lecciones</span>
                                        </div>
                                        <div className="space-y-1">
                                            {module.lessons.map((lesson, j) => (
                                                <p key={j} className="text-sm text-text-secondary pl-4">
                                                    • {lesson}
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {selectedType.id === 'ebook' && (
                            <div className="space-y-3">
                                {ebookTemplates.map((chapter) => (
                                    <div key={chapter.id} className="bg-background rounded-xl p-4 border border-border flex items-center justify-between">
                                        <h5 className="font-medium text-text-primary">{chapter.title}</h5>
                                        <span className="text-xs text-text-secondary">{chapter.pages} páginas</span>
                                    </div>
                                ))}
                                <p className="text-sm text-text-secondary text-center">
                                    Total: ~38 páginas
                                </p>
                            </div>
                        )}

                        {(selectedType.id === 'template' || selectedType.id === 'preset') && (
                            <div className="bg-background rounded-xl p-6 border border-border text-center">
                                <Package size={48} className="mx-auto text-text-secondary mb-4" />
                                <p className="text-text-secondary mb-4">
                                    Lista los items que incluirá tu {selectedType.label.toLowerCase()}
                                </p>
                                <textarea
                                    placeholder="Ej: Template 1, Template 2, Bonus template..."
                                    className="w-full p-3 bg-surface border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none resize-none"
                                    rows={4}
                                />
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(1)}
                                className="flex-1 py-3 bg-surface-hover text-text-primary rounded-xl font-medium hover:bg-surface transition"
                            >
                                Atrás
                            </button>
                            <button
                                onClick={() => setCurrentStep(3)}
                                className="flex-1 py-3 bg-primary text-background rounded-xl font-medium hover:opacity-90 transition"
                            >
                                Continuar
                            </button>
                        </div>
                    </motion.div>
                )}

                {currentStep === 3 && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-4"
                    >
                        <h4 className="text-lg font-semibold text-text-primary">Precio y lanzamiento</h4>

                        <div className="bg-background rounded-xl p-4 border border-border">
                            <label className="block text-sm text-text-secondary mb-2">Precio sugerido</label>
                            <div className="flex items-center gap-2">
                                <DollarSign size={20} className="text-text-secondary" />
                                <input
                                    type="text"
                                    value={productData.price}
                                    onChange={(e) => setProductData({ ...productData, price: e.target.value })}
                                    placeholder="47"
                                    className="w-full p-3 bg-surface border border-border rounded-xl text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-primary outline-none"
                                />
                                <span className="text-text-secondary">USD</span>
                            </div>
                            <p className="text-xs text-text-secondary mt-2">
                                Rango típico: {selectedType.priceRange}
                            </p>
                        </div>

                        <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
                            <h5 className="font-medium text-primary mb-3">💡 Tips de precio</h5>
                            <div className="space-y-2">
                                {pricingTips[selectedType.id]?.map((tip, i) => (
                                    <p key={i} className="text-sm text-text-secondary">{tip}</p>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setCurrentStep(2)}
                                className="flex-1 py-3 bg-surface-hover text-text-primary rounded-xl font-medium hover:bg-surface transition"
                            >
                                Atrás
                            </button>
                            <button
                                onClick={() => {
                                    // Would save to database
                                    alert('Producto guardado! (demo)')
                                    setCurrentStep(0)
                                    setSelectedType(null)
                                    setProductData({ name: '', description: '', audience: '', modules: [], price: '' })
                                }}
                                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:opacity-90 transition flex items-center justify-center gap-2"
                            >
                                <Check size={18} />
                                Guardar Producto
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-6 border border-green-500/20">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                        <Package size={24} className="text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-text-primary">Productos Digitales</h2>
                        <p className="text-sm text-text-secondary">Crea y planifica tus productos</p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="bg-surface rounded-xl p-6 shadow-card border border-border min-h-[500px]">
                {currentStep === 0 ? (
                    <>
                        <h3 className="text-lg font-semibold text-text-primary mb-4">¿Qué tipo de producto quieres crear?</h3>
                        {renderTypeSelection()}
                    </>
                ) : (
                    renderProductBuilder()
                )}
            </div>
        </div>
    )
}
