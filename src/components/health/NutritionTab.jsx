import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { Utensils, Plus, Search, Flame, Drumstick, Wheat, Droplet, Clock, ChefHat } from 'lucide-react'

// Sub-components
import RecipeFinder from './RecipeFinder'
import MealLog from './MealLog'

export default function NutritionTab({ userId }) {
    const [activeSection, setActiveSection] = useState('dashboard')
    const [todayMeals, setTodayMeals] = useState([])
    const [caloriesGoal] = useState(2000) // Based on user's exercise routine
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchTodayMeals()
    }, [userId])

    const fetchTodayMeals = async () => {
        setLoading(true)
        const today = new Date().toISOString().split('T')[0]

        const { data, error } = await supabase
            .from('meal_logs')
            .select(`
                *,
                recipe:recipes(name, total_calories, total_protein, total_carbs, total_fat)
            `)
            .eq('user_id', userId)
            .gte('logged_at', `${today}T00:00:00`)
            .lte('logged_at', `${today}T23:59:59`)
            .order('logged_at', { ascending: true })

        if (!error && data) {
            setTodayMeals(data)
        }
        setLoading(false)
    }

    // Calculate totals
    const totalCalories = todayMeals.reduce((sum, meal) => {
        return sum + (meal.recipe?.total_calories || 0) * (meal.servings || 1)
    }, 0)

    const totalProtein = todayMeals.reduce((sum, meal) => {
        return sum + (meal.recipe?.total_protein || 0) * (meal.servings || 1)
    }, 0)

    const totalCarbs = todayMeals.reduce((sum, meal) => {
        return sum + (meal.recipe?.total_carbs || 0) * (meal.servings || 1)
    }, 0)

    const totalFat = todayMeals.reduce((sum, meal) => {
        return sum + (meal.recipe?.total_fat || 0) * (meal.servings || 1)
    }, 0)

    const caloriesPercentage = Math.min((totalCalories / caloriesGoal) * 100, 100)

    const sections = [
        { id: 'dashboard', label: 'Dashboard', icon: Flame },
        { id: 'recipes', label: 'Buscar Recetas', icon: Search },
        { id: 'log', label: 'Registrar Comida', icon: Plus }
    ]

    return (
        <div className="space-y-6">
            {/* Section Tabs */}
            <div className="flex gap-2 flex-wrap">
                {sections.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveSection(id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${activeSection === id
                                ? 'bg-primary text-white shadow-lg'
                                : 'bg-surface text-text-secondary hover:bg-surface/80'
                            }`}
                    >
                        <Icon size={18} />
                        {label}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {activeSection === 'dashboard' && (
                    <motion.div
                        key="dashboard"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-6"
                    >
                        {/* Calories Progress */}
                        <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                                    <Flame className="text-orange-500" />
                                    Calorías de Hoy
                                </h3>
                                <span className="text-2xl font-bold text-primary">
                                    {Math.round(totalCalories)} / {caloriesGoal}
                                </span>
                            </div>

                            <div className="w-full bg-background rounded-full h-4 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${caloriesPercentage}%` }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    className={`h-full rounded-full ${caloriesPercentage > 100
                                            ? 'bg-red-500'
                                            : caloriesPercentage > 80
                                                ? 'bg-yellow-500'
                                                : 'bg-green-500'
                                        }`}
                                />
                            </div>

                            <p className="text-sm text-text-secondary mt-2">
                                {caloriesGoal - totalCalories > 0
                                    ? `Te quedan ${Math.round(caloriesGoal - totalCalories)} calorías`
                                    : `Excediste por ${Math.round(totalCalories - caloriesGoal)} calorías`
                                }
                            </p>
                        </div>

                        {/* Macros Grid */}
                        <div className="grid grid-cols-3 gap-4">
                            <MacroCard
                                icon={Drumstick}
                                label="Proteína"
                                value={totalProtein}
                                goal={150}
                                unit="g"
                                color="text-red-400"
                            />
                            <MacroCard
                                icon={Wheat}
                                label="Carbohidratos"
                                value={totalCarbs}
                                goal={250}
                                unit="g"
                                color="text-amber-400"
                            />
                            <MacroCard
                                icon={Droplet}
                                label="Grasas"
                                value={totalFat}
                                goal={65}
                                unit="g"
                                color="text-blue-400"
                            />
                        </div>

                        {/* Today's Meals */}
                        <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                                <ChefHat className="text-primary" />
                                Comidas de Hoy
                            </h3>

                            {loading ? (
                                <div className="text-center py-8 text-text-secondary">
                                    Cargando...
                                </div>
                            ) : todayMeals.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-text-secondary mb-4">No has registrado comidas hoy</p>
                                    <button
                                        onClick={() => setActiveSection('log')}
                                        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
                                    >
                                        Registrar primera comida
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {todayMeals.map((meal) => (
                                        <div
                                            key={meal.id}
                                            className="flex items-center justify-between p-3 bg-background rounded-lg"
                                        >
                                            <div>
                                                <span className="text-xs uppercase text-text-secondary">
                                                    {getMealTypeLabel(meal.meal_type)}
                                                </span>
                                                <p className="font-medium text-text-primary">
                                                    {meal.recipe?.name || 'Comida rápida'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <span className="font-semibold text-primary">
                                                    {Math.round((meal.recipe?.total_calories || 0) * (meal.servings || 1))} kcal
                                                </span>
                                                <p className="text-xs text-text-secondary">
                                                    {new Date(meal.logged_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Exercise Connection */}
                        <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-xl p-4 border border-green-500/20">
                            <p className="text-sm text-text-secondary">
                                💡 <strong>Conexión con Ejercicio:</strong> Basado en tu rutina de principiante (3 días/semana), tu meta calórica está ajustada a {caloriesGoal} kcal para mantener energía y reducir grasa abdominal gradualmente.
                            </p>
                        </div>
                    </motion.div>
                )}

                {activeSection === 'recipes' && (
                    <motion.div
                        key="recipes"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <RecipeFinder userId={userId} onRecipeSelect={() => setActiveSection('log')} />
                    </motion.div>
                )}

                {activeSection === 'log' && (
                    <motion.div
                        key="log"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <MealLog userId={userId} onMealLogged={fetchTodayMeals} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function MacroCard({ icon: Icon, label, value, goal, unit, color }) {
    const percentage = Math.min((value / goal) * 100, 100)

    return (
        <div className="bg-surface rounded-xl p-4 shadow-card border border-border">
            <div className="flex items-center gap-2 mb-2">
                <Icon size={18} className={color} />
                <span className="text-sm text-text-secondary">{label}</span>
            </div>
            <p className="text-xl font-bold text-text-primary">
                {Math.round(value)}<span className="text-sm font-normal text-text-secondary">/{goal}{unit}</span>
            </p>
            <div className="w-full bg-background rounded-full h-2 mt-2 overflow-hidden">
                <div
                    style={{ width: `${percentage}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${percentage > 100 ? 'bg-red-500' : 'bg-primary'
                        }`}
                />
            </div>
        </div>
    )
}

function getMealTypeLabel(type) {
    const labels = {
        breakfast: '🌅 Desayuno',
        lunch: '☀️ Almuerzo',
        dinner: '🌙 Cena',
        snack: '🍎 Snack'
    }
    return labels[type] || type
}
