import { MealPlan, PlannedMeal, Recipe, ShoppingListItem, RecipeIngredient } from '../types/meals';
import { logger } from '@/utils/logger';

export interface ShoppingList {
  id: string;
  mealPlanId: string;
  items: ShoppingListItem[];
  categories: { [category: string]: ShoppingListItem[] };
  totalItems: number;
  estimatedCost: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryGroup {
  name: string;
  items: ShoppingListItem[];
  itemCount: number;
  isExpanded: boolean;
}

// Category mapping for common ingredients
const CATEGORY_MAP: { [key: string]: string } = {
  // Produce
  tomato: 'Produce', tomatoes: 'Produce', lettuce: 'Produce', potato: 'Produce',
  carrot: 'Produce', onion: 'Produce', garlic: 'Produce', pepper: 'Produce',
  cucumber: 'Produce', spinach: 'Produce', broccoli: 'Produce', apple: 'Produce',
  banana: 'Produce', orange: 'Produce', lemon: 'Produce', lime: 'Produce',
  avocado: 'Produce', strawberry: 'Produce', blueberry: 'Produce', grape: 'Produce',

  // Dairy
  milk: 'Dairy', cheese: 'Dairy', yogurt: 'Dairy', butter: 'Dairy',
  cream: 'Dairy', 'sour cream': 'Dairy', 'cottage cheese': 'Dairy',

  // Meat & Seafood
  chicken: 'Meat', beef: 'Meat', pork: 'Meat', turkey: 'Meat',
  bacon: 'Meat', sausage: 'Meat', ham: 'Meat', lamb: 'Meat',
  salmon: 'Seafood', tuna: 'Seafood', shrimp: 'Seafood', cod: 'Seafood',

  // Pantry
  rice: 'Pantry', pasta: 'Pantry', bread: 'Bakery', flour: 'Pantry',
  sugar: 'Pantry', salt: 'Pantry', pepper: 'Pantry', oil: 'Pantry',
  vinegar: 'Pantry', sauce: 'Pantry', beans: 'Pantry', lentils: 'Pantry',

  // Spices & Seasonings
  cinnamon: 'Spices', paprika: 'Spices', cumin: 'Spices', oregano: 'Spices',
  basil: 'Spices', thyme: 'Spices', rosemary: 'Spices', parsley: 'Spices',

  // Bakery
  bread: 'Bakery', bagel: 'Bakery', muffin: 'Bakery', croissant: 'Bakery',
  tortilla: 'Bakery', roll: 'Bakery', bun: 'Bakery',

  // Frozen
  'frozen vegetables': 'Frozen', 'ice cream': 'Frozen', 'frozen fruit': 'Frozen',

  // Beverages
  juice: 'Beverages', soda: 'Beverages', coffee: 'Beverages', tea: 'Beverages',
  water: 'Beverages', beer: 'Beverages', wine: 'Beverages',
};

// Unit conversion map
const UNIT_CONVERSIONS: { [key: string]: { [key: string]: number } } = {
  // Volume conversions
  cup: { ml: 237, liter: 0.237, gallon: 0.0625, pint: 0.5, quart: 0.25, tablespoon: 16, teaspoon: 48 },
  tablespoon: { ml: 15, cup: 0.0625, teaspoon: 3 },
  teaspoon: { ml: 5, tablespoon: 0.333, cup: 0.0208 },
  liter: { ml: 1000, cup: 4.227, gallon: 0.264, quart: 1.057 },
  ml: { liter: 0.001, cup: 0.00422, tablespoon: 0.0676 },

  // Weight conversions
  pound: { ounce: 16, gram: 453.592, kilogram: 0.453592 },
  ounce: { pound: 0.0625, gram: 28.3495, kilogram: 0.0283495 },
  gram: { kilogram: 0.001, pound: 0.00220462, ounce: 0.035274 },
  kilogram: { gram: 1000, pound: 2.20462, ounce: 35.274 },
};

export class ShoppingListService {
  /**
   * Generate a shopping list from a meal plan
   */
  static generateFromMealPlan(mealPlan: MealPlan): ShoppingList {
    try {
      // Extract all ingredients from all recipes
      const allIngredients = this.extractAllIngredients(mealPlan);

      // Group and aggregate ingredients
      const aggregatedIngredients = this.aggregateIngredients(allIngredients);

      // Group by category
      const categories = this.groupByCategory(aggregatedIngredients);

      // Calculate estimated cost
      const estimatedCost = this.calculateEstimatedCost(aggregatedIngredients);

      return {
        id: `shopping_list_${Date.now()}`,
        mealPlanId: mealPlan.id,
        items: aggregatedIngredients,
        categories,
        totalItems: aggregatedIngredients.length,
        estimatedCost,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Error generating shopping list:', error);
      throw error;
    }
  }

  /**
   * Extract all ingredients from meal plan recipes
   */
  private static extractAllIngredients(mealPlan: MealPlan): Array<{
    ingredient: RecipeIngredient;
    recipeId: string;
    recipeTitle: string;
    servingsRatio: number;
  }> {
    const ingredients: Array<{
      ingredient: RecipeIngredient;
      recipeId: string;
      recipeTitle: string;
      servingsRatio: number;
    }> = [];

    mealPlan.meals.forEach((meal) => {
      if (meal.recipe && meal.recipe.ingredients) {
        const servingsRatio = meal.servings / meal.recipe.servings;

        meal.recipe.ingredients.forEach((ingredient) => {
          ingredients.push({
            ingredient,
            recipeId: meal.recipe!.id,
            recipeTitle: meal.recipe!.title,
            servingsRatio,
          });
        });
      }
    });

    return ingredients;
  }

  /**
   * Aggregate ingredients by name and unit
   */
  private static aggregateIngredients(
    ingredients: Array<{
      ingredient: RecipeIngredient;
      recipeId: string;
      recipeTitle: string;
      servingsRatio: number;
    }>
  ): ShoppingListItem[] {
    const aggregated = new Map<string, ShoppingListItem>();

    ingredients.forEach(({ ingredient, recipeId, recipeTitle, servingsRatio }) => {
      const key = `${ingredient.name.toLowerCase()}_${ingredient.unit.toLowerCase()}`;
      const adjustedAmount = ingredient.amount * servingsRatio;

      if (aggregated.has(key)) {
        const existing = aggregated.get(key)!;
        existing.amount += adjustedAmount;
        if (!existing.recipeIds.includes(recipeId)) {
          existing.recipeIds.push(recipeId);
          if (existing.notes) {
            existing.notes += `, ${recipeTitle}`;
          } else {
            existing.notes = `For: ${recipeTitle}`;
          }
        }
      } else {
        const category = this.determineCategory(ingredient.name);

        aggregated.set(key, {
          id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: ingredient.name,
          amount: adjustedAmount,
          unit: ingredient.unit,
          category,
          isPurchased: false,
          recipeIds: [recipeId],
          notes: `For: ${recipeTitle}`,
        });
      }
    });

    // Round amounts to reasonable precision
    return Array.from(aggregated.values()).map(item => ({
      ...item,
      amount: Math.round(item.amount * 100) / 100,
    }));
  }

  /**
   * Determine the category for an ingredient
   */
  private static determineCategory(ingredientName: string): string {
    const lowerName = ingredientName.toLowerCase();

    // Check exact matches first
    if (CATEGORY_MAP[lowerName]) {
      return CATEGORY_MAP[lowerName];
    }

    // Check partial matches
    for (const [keyword, category] of Object.entries(CATEGORY_MAP)) {
      if (lowerName.includes(keyword)) {
        return category;
      }
    }

    // Default category
    return 'Other';
  }

  /**
   * Group items by category
   */
  private static groupByCategory(items: ShoppingListItem[]): { [category: string]: ShoppingListItem[] } {
    const categories: { [category: string]: ShoppingListItem[] } = {};

    // Define category order
    const categoryOrder = ['Produce', 'Meat', 'Seafood', 'Dairy', 'Bakery', 'Pantry', 'Spices', 'Frozen', 'Beverages', 'Other'];

    // Initialize categories
    categoryOrder.forEach(cat => {
      categories[cat] = [];
    });

    // Group items
    items.forEach(item => {
      const category = item.category || 'Other';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(item);
    });

    // Remove empty categories
    Object.keys(categories).forEach(key => {
      if (categories[key].length === 0) {
        delete categories[key];
      }
    });

    return categories;
  }

  /**
   * Calculate estimated cost (placeholder - would need price data)
   */
  private static calculateEstimatedCost(items: ShoppingListItem[]): number {
    // This is a placeholder. In a real app, you'd have price data
    const averagePricePerItem = 3.50;
    return items.reduce((total, item) => {
      const itemCost = item.price || averagePricePerItem;
      return total + itemCost;
    }, 0);
  }

  /**
   * Convert units for aggregation
   */
  private static convertUnit(amount: number, fromUnit: string, toUnit: string): number {
    const from = fromUnit.toLowerCase();
    const to = toUnit.toLowerCase();

    if (from === to) return amount;

    // Check if conversion exists
    if (UNIT_CONVERSIONS[from] && UNIT_CONVERSIONS[from][to]) {
      return amount * UNIT_CONVERSIONS[from][to];
    }

    // Check reverse conversion
    if (UNIT_CONVERSIONS[to] && UNIT_CONVERSIONS[to][from]) {
      return amount / UNIT_CONVERSIONS[to][from];
    }

    // No conversion available, return original
    return amount;
  }

  /**
   * Export shopping list as text for sharing
   */
  static exportAsText(shoppingList: ShoppingList): string {
    let text = 'Shopping List\n';
    text += '=' .repeat(30) + '\n\n';

    Object.entries(shoppingList.categories).forEach(([category, items]) => {
      text += `${category}\n`;
      text += '-'.repeat(20) + '\n';

      items.forEach(item => {
        const amount = item.amount % 1 === 0 ? item.amount.toString() : item.amount.toFixed(2);
        text += `☐ ${item.name} - ${amount} ${item.unit}\n`;
      });

      text += '\n';
    });

    text += `\nTotal Items: ${shoppingList.totalItems}\n`;
    text += `Estimated Cost: $${shoppingList.estimatedCost.toFixed(2)}\n`;

    return text;
  }

  /**
   * Mark item as purchased/unpurchased
   */
  static toggleItemPurchased(shoppingList: ShoppingList, itemId: string): ShoppingList {
    const updatedItems = shoppingList.items.map(item =>
      item.id === itemId ? { ...item, isPurchased: !item.isPurchased } : item
    );

    const updatedCategories: { [key: string]: ShoppingListItem[] } = {};
    Object.entries(shoppingList.categories).forEach(([category, items]) => {
      updatedCategories[category] = items.map(item =>
        item.id === itemId ? { ...item, isPurchased: !item.isPurchased } : item
      );
    });

    return {
      ...shoppingList,
      items: updatedItems,
      categories: updatedCategories,
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Update item quantity
   */
  static updateItemQuantity(shoppingList: ShoppingList, itemId: string, newAmount: number): ShoppingList {
    if (newAmount <= 0) return shoppingList;

    const updatedItems = shoppingList.items.map(item =>
      item.id === itemId ? { ...item, amount: newAmount } : item
    );

    const updatedCategories: { [key: string]: ShoppingListItem[] } = {};
    Object.entries(shoppingList.categories).forEach(([category, items]) => {
      updatedCategories[category] = items.map(item =>
        item.id === itemId ? { ...item, amount: newAmount } : item
      );
    });

    return {
      ...shoppingList,
      items: updatedItems,
      categories: updatedCategories,
      updatedAt: new Date().toISOString(),
    };
  }
}