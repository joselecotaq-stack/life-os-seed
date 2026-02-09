import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Clock, Flame, ChefHat, Sparkles, Plus } from 'lucide-react'

export default function RecipeFinder({ userId, onRecipeSelect }) {
    const [ingredients, setIngredients] = useState([])
    const [inputValue, setInputValue] = useState('')
    const [recipes, setRecipes] = useState([])
    const [loading, setLoading] = useState(false)
    const [selectedRecipe, setSelectedRecipe] = useState(null)

    // Common ingredients suggestions
    const suggestions = [
        'pollo', 'arroz', 'huevo', 'tomate', 'cebolla', 'limón',
        'aguacate', 'atún', 'papa', 'plátano', 'avena', 'leche'
    ]

    const addIngredient = (ingredient) => {
        const cleaned = ingredient.trim().toLowerCase()
        if (cleaned && !ingredients.includes(cleaned)) {
            setIngredients([...ingredients, cleaned])
        }
        setInputValue('')
    }

    const removeIngredient = (ingredient) => {
        setIngredients(ingredients.filter(i => i !== ingredient))
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            addIngredient(inputValue)
        }
    }

    const searchRecipes = async () => {
        if (ingredients.length === 0) return

        setLoading(true)

        // Search recipes that contain any of the ingredients
        const { data, error } = await supabase
            .from('recipes')
            .select('*')
            .order('created_at', { ascending: false })

        if (!error && data) {
            // Filter recipes that match ingredients (simple matching for now)
            const filtered = data.filter(recipe => {
                const recipeIngredients = recipe.ingredients || []
                return ingredients.some(searchIng =>
                    recipeIngredients.some(ri =>
                        ri.name?.toLowerCase().includes(searchIng) ||
                        searchIng.includes(ri.name?.toLowerCase())
                    )
                )
            })
            setRecipes(filtered.length > 0 ? filtered : data.slice(0, 5))
        }

        setLoading(false)
    }

    // Auto-search when ingredients change
    useEffect(() => {
        if (ingredients.length > 0) {
            const timeout = setTimeout(searchRecipes, 500)
            return () => clearTimeout(timeout)
        }
    }, [ingredients])

    return (
        <div className="space-y-6">
            {/* Ingredient Input */}
            <div className="bg-surface rounded-xl p-6 shadow-card border border-border">
                <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                    <ChefHat className="text-primary" />
                    ¿Qué ingredientes tienes?
                </h3>

                <div className="flex gap-2 mb-4">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Escribe un ingrediente y presiona Enter..."
                        className="flex-1 px-4 py-3 bg-background rounded-lg border border-border text-text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <button
                        onClick={() => addIngredient(inputValue)}
                        disabled={!inputValue.trim()}
                        className="px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Plus size={20} />
                    </button>
                </div>

                {/* Current Ingredients */}
                {ingredients.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {ingredients.map((ing) => (
                            <motion.span
                                key={ing}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/20 text-primary rounded-full text-sm"
                            >
                                {ing}
                                <button
                                    onClick={() => removeIngredient(ing)}
                                    className="hover:bg-primary/30 rounded-full p-0.5"
                                >
                                    <X size={14} />
                                </button>
                            </motion.span>
                        ))}
                    </div>
                )}

                {/* Quick Suggestions */}
                <div>
                    <p className="text-xs text-text-secondary mb-2">Sugerencias rápidas:</p>
                    <div className="flex flex-wrap gap-2">
                        {suggestions
                            .filter(s => !ingredients.includes(s))
                            .slice(0, 6)
                            .map((sug) => (
                                <button
                                    key={sug}
                                    onClick={() => addIngredient(sug)}
                                    className="px-3 py-1 bg-background text-text-secondary rounded-full text-sm hover:bg-surface hover:text-text-primary transition"
                                >
                                    + {sug}
                                </button>
                            ))}
                    </div>
                </div>
            </div>

            {/* Results */}
            {loading ? (
                <div className="text-center py-12">
                    <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                    <p className="text-text-secondary">Buscando recetas...</p>
                </div>
            ) : recipes.length > 0 ? (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                        <Sparkles className="text-yellow-500" />
                        Recetas sugeridas ({recipes.length})
                    </h3>

                    <div className="grid gap-4">
                        {recipes.map((recipe) => (
                            <motion.div
                                key={recipe.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-surface rounded-xl p-4 shadow-card border border-border hover:border-primary/50 transition cursor-pointer"
                                onClick={() => setSelectedRecipe(selectedRecipe?.id === recipe.id ? null : recipe)}
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h4 className="font-semibold text-text-primary">{recipe.name}</h4>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-text-secondary">
                                            <span className="flex items-center gap-1">
                                                <Clock size={14} />
                                                {recipe.prep_time_minutes || 15} min
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Flame size={14} className="text-orange-500" />
                                                {recipe.total_calories || '~'} kcal
                                            </span>
                                        </div>
                                    </div>
                                    {recipe.tags && recipe.tags.length > 0 && (
                                        <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full">
                                            {recipe.tags[0]}
                                        </span>
                                    )}
                                </div>

                                {/* Expanded View */}
                                <AnimatePresence>
                                    {selectedRecipe?.id === recipe.id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="mt-4 pt-4 border-t border-border">
                                                {/* Ingredients */}
                                                <h5 className="font-medium text-text-primary mb-2">Ingredientes:</h5>
                                                <ul className="space-y-1 mb-4">
                                                    {(recipe.ingredients || []).map((ing, idx) => (
                                                        <li key={idx} className="text-sm text-text-secondary">
                                                            • {ing.quantity} {ing.unit} de {ing.name}
                                                        </li>
                                                    ))}
                                                </ul>

                                                {/* Instructions */}
                                                <h5 className="font-medium text-text-primary mb-2">Preparación:</h5>
                                                <ol className="space-y-2 mb-4">
                                                    {(recipe.instructions || []).map((step, idx) => (
                                                        <li key={idx} className="text-sm text-text-secondary flex gap-2">
                                                            <span className="font-semibold text-primary">{idx + 1}.</span>
                                                            {step}
                                                        </li>
                                                    ))}
                                                </ol>

                                                {/* Macros */}
                                                <div className="grid grid-cols-4 gap-2 mb-4">
                                                    <div className="text-center p-2 bg-background rounded-lg">
                                                        <p className="text-xs text-text-secondary">Calorías</p>
                                                        <p className="font-semibold text-orange-500">{recipe.total_calories || 0}</p>
                                                    </div>
                                                    <div className="text-center p-2 bg-background rounded-lg">
                                                        <p className="text-xs text-text-secondary">Proteína</p>
                                                        <p className="font-semibold text-red-400">{recipe.total_protein || 0}g</p>
                                                    </div>
                                                    <div className="text-center p-2 bg-background rounded-lg">
                                                        <p className="text-xs text-text-secondary">Carbos</p>
                                                        <p className="font-semibold text-amber-400">{recipe.total_carbs || 0}g</p>
                                                    </div>
                                                    <div className="text-center p-2 bg-background rounded-lg">
                                                        <p className="text-xs text-text-secondary">Grasa</p>
                                                        <p className="font-semibold text-blue-400">{recipe.total_fat || 0}g</p>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        onRecipeSelect?.(recipe)
                                                    }}
                                                    className="w-full py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
                                                >
                                                    Registrar esta comida
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>
                </div>
            ) : ingredients.length > 0 ? (
                <div className="text-center py-12 bg-surface rounded-xl border border-border">
                    <ChefHat size={48} className="mx-auto text-text-secondary mb-4" />
                    <p className="text-text-secondary mb-2">No encontramos recetas con esos ingredientes</p>
                    <p className="text-sm text-text-secondary">Prueba agregando más ingredientes o diferentes</p>
                </div>
            ) : null}
        </div>
    )
}
