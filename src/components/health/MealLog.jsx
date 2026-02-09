import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion } from 'framer-motion'
import { Plus, Check, Clock, Utensils, Coffee, Sun, Moon, Apple } from 'lucide-react'

export default function MealLog({ userId, onMealLogged }) {
    const [recipes, setRecipes] = useState([])
    const [selectedRecipe, setSelectedRecipe] = useState(null)
    const [mealType, setMealType] = useState('lunch')
    const [servings, setServings] = useState(1)
    const [customDescription, setCustomDescription] = useState('')
    const [customCalories, setCustomCalories] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [mode, setMode] = useState('recipe') // 'recipe' or 'quick'

    useEffect(() => {
        fetchRecipes()
    }, [])

    const fetchRecipes = async () => {
        const { data } = await supabase
            .from('recipes')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20)

        if (data) setRecipes(data)
    }

    const mealTypes = [
        { id: 'breakfast', label: 'Desayuno', icon: Coffee, time: '6:00 - 11:00' },
        { id: 'lunch', label: 'Almuerzo', icon: Sun, time: '12:00 - 15:00' },
        { id: 'dinner', label: 'Cena', icon: Moon, time: '18:00 - 22:00' },
        { id: 'snack', label: 'Snack', icon: Apple, time: 'Cualquier hora' }
    ]

    const logMeal = async () => {
        if (mode === 'recipe' && !selectedRecipe) return
        if (mode === 'quick' && !customDescription) return

        setLoading(true)

        const mealData = {
            user_id: userId,
            meal_type: mealType,
            logged_at: new Date().toISOString(),
            servings: servings
        }

        if (mode === 'recipe') {
            mealData.recipe_id = selectedRecipe.id
        } else {
            mealData.custom_ingredients = [{
                name: customDescription,
                calories: parseInt(customCalories) || 0
            }]
            mealData.notes = customDescription
        }

        const { error } = await supabase
            .from('meal_logs')
            .insert(mealData)

        setLoading(false)

        if (!error) {
            setSuccess(true)
            setTimeout(() => {
                setSuccess(false)
                setSelectedRecipe(null)
                setCustomDescription('')
                setCustomCalories('')
                setServings(1)
                onMealLogged?.()
            }, 1500)
        }
    }

    return (
        <div className="space-y-6">
            {/* Mode Toggle */}
            <div className="flex gap-2">
                <button
                    onClick={() => setMode('recipe')}
                    className={`flex-1 py-3 rounded-lg font-medium transition ${mode === 'recipe'
                            ? 'bg-primary text-white'
                            : 'bg-surface text-text-secondary hover:bg-surface/80'
                        }`}
                >
                    <Utensils size={18} className="inline mr-2" />
                    Elegir receta
                </button>
                <button
                    onClick={() => setMode('quick')}
                    className={`flex-1 py-3 rounded-lg font-medium transition ${mode === 'quick'
                            ? 'bg-primary text-white'
                            : 'bg-surface text-text-secondary hover:bg-surface/80'
                        }`}
                >
                    <Plus size={18} className="inline mr-2" />
                    Registro rápido
                </button>
            </div>

            {/* Meal Type Selection */}
            <div className="bg-surface rounded-xl p-4 shadow-card border border-border">
                <p className="text-sm text-text-secondary mb-3">¿Qué comida es?</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {mealTypes.map(({ id, label, icon: Icon, time }) => (
                        <button
                            key={id}
                            onClick={() => setMealType(id)}
                            className={`p-3 rounded-lg text-center transition ${mealType === id
                                    ? 'bg-primary text-white'
                                    : 'bg-background text-text-secondary hover:bg-background/80'
                                }`}
                        >
                            <Icon size={20} className="mx-auto mb-1" />
                            <p className="font-medium text-sm">{label}</p>
                            <p className="text-xs opacity-70">{time}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Recipe Selection Mode */}
            {mode === 'recipe' && (
                <div className="bg-surface rounded-xl p-4 shadow-card border border-border">
                    <p className="text-sm text-text-secondary mb-3">Selecciona una receta:</p>

                    {recipes.length === 0 ? (
                        <p className="text-center py-8 text-text-secondary">
                            No hay recetas guardadas. Ve a "Buscar Recetas" para agregar algunas.
                        </p>
                    ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {recipes.map((recipe) => (
                                <button
                                    key={recipe.id}
                                    onClick={() => setSelectedRecipe(recipe)}
                                    className={`w-full p-3 rounded-lg text-left transition flex items-center justify-between ${selectedRecipe?.id === recipe.id
                                            ? 'bg-primary/20 border-2 border-primary'
                                            : 'bg-background hover:bg-background/80 border-2 border-transparent'
                                        }`}
                                >
                                    <div>
                                        <p className="font-medium text-text-primary">{recipe.name}</p>
                                        <p className="text-sm text-text-secondary">
                                            {recipe.total_calories || '~'} kcal • {recipe.prep_time_minutes || 15} min
                                        </p>
                                    </div>
                                    {selectedRecipe?.id === recipe.id && (
                                        <Check className="text-primary" size={20} />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Servings */}
                    {selectedRecipe && (
                        <div className="mt-4 pt-4 border-t border-border">
                            <label className="text-sm text-text-secondary block mb-2">
                                ¿Cuántas porciones?
                            </label>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setServings(Math.max(0.5, servings - 0.5))}
                                    className="w-10 h-10 rounded-lg bg-background text-text-primary font-bold hover:bg-primary/20 transition"
                                >
                                    -
                                </button>
                                <span className="text-xl font-semibold text-text-primary w-16 text-center">
                                    {servings}
                                </span>
                                <button
                                    onClick={() => setServings(servings + 0.5)}
                                    className="w-10 h-10 rounded-lg bg-background text-text-primary font-bold hover:bg-primary/20 transition"
                                >
                                    +
                                </button>
                                <span className="text-sm text-text-secondary ml-4">
                                    = {Math.round((selectedRecipe.total_calories || 0) * servings)} kcal
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Quick Log Mode */}
            {mode === 'quick' && (
                <div className="bg-surface rounded-xl p-4 shadow-card border border-border space-y-4">
                    <div>
                        <label className="text-sm text-text-secondary block mb-2">
                            ¿Qué comiste?
                        </label>
                        <input
                            type="text"
                            value={customDescription}
                            onChange={(e) => setCustomDescription(e.target.value)}
                            placeholder="Ej: Sandwich de jamón con queso"
                            className="w-full px-4 py-3 bg-background rounded-lg border border-border text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                    </div>
                    <div>
                        <label className="text-sm text-text-secondary block mb-2">
                            Calorías aproximadas (opcional)
                        </label>
                        <input
                            type="number"
                            value={customCalories}
                            onChange={(e) => setCustomCalories(e.target.value)}
                            placeholder="Ej: 350"
                            className="w-full px-4 py-3 bg-background rounded-lg border border-border text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                    </div>
                </div>
            )}

            {/* Submit Button */}
            <motion.button
                onClick={logMeal}
                disabled={loading || success || (mode === 'recipe' && !selectedRecipe) || (mode === 'quick' && !customDescription)}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 rounded-xl font-semibold text-lg transition flex items-center justify-center gap-2 ${success
                        ? 'bg-green-500 text-white'
                        : 'bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed'
                    }`}
            >
                {loading ? (
                    <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                ) : success ? (
                    <>
                        <Check size={20} />
                        ¡Registrado!
                    </>
                ) : (
                    <>
                        <Plus size={20} />
                        Registrar comida
                    </>
                )}
            </motion.button>

            {/* Tip */}
            <div className="bg-blue-500/10 rounded-xl p-4 border border-blue-500/20">
                <p className="text-sm text-text-secondary">
                    💡 <strong>Tip:</strong> No te preocupes si no sabes las calorías exactas.
                    Un "puñito" de arroz cocido son ~100 kcal, una pechuga de pollo ~165 kcal,
                    un huevo ~70 kcal.
                </p>
            </div>
        </div>
    )
}
