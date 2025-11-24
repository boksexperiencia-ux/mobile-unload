export interface MealPlanTemplate {
  id: string;
  name: string;
  description: string;
  category: 'quick' | 'family' | 'budget' | 'healthy';
  imageUrl: string;
  duration: number; // days
  totalMeals: number;
  estimatedCost: number;
  avgPrepTime: number;
  meals: Array<{
    day: number;
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    recipeName: string;
    recipeId?: string;
    prepTime: number;
    calories: number;
    servings: number;
    ingredients?: string[];
    tags?: string[];
  }>;
  tags: string[];
  dietaryInfo: {
    vegetarian?: boolean;
    vegan?: boolean;
    glutenFree?: boolean;
    dairyFree?: boolean;
    nutFree?: boolean;
  };
}

export const MEAL_PLAN_TEMPLATES: MealPlanTemplate[] = [
  {
    id: 'busy-week',
    name: 'Busy Week',
    description: 'Quick and easy meals that take less than 30 minutes to prepare. Perfect for hectic schedules!',
    category: 'quick',
    imageUrl: 'https://images.unsplash.com/photo-1543362906-acfc16c67564',
    duration: 7,
    totalMeals: 21,
    estimatedCost: 120,
    avgPrepTime: 25,
    tags: ['Quick', 'Easy', 'Time-Saver', '30-min meals'],
    dietaryInfo: {
      vegetarian: false,
      nutFree: true,
    },
    meals: [
      // Day 1
      {
        day: 1,
        mealType: 'breakfast',
        recipeName: 'Overnight Oats',
        prepTime: 5,
        calories: 320,
        servings: 4,
        ingredients: ['oats', 'milk', 'honey', 'berries'],
        tags: ['no-cook', 'make-ahead'],
      },
      {
        day: 1,
        mealType: 'lunch',
        recipeName: 'Caesar Wrap',
        prepTime: 15,
        calories: 450,
        servings: 4,
        ingredients: ['tortilla', 'chicken', 'romaine', 'caesar dressing'],
        tags: ['quick', 'portable'],
      },
      {
        day: 1,
        mealType: 'dinner',
        recipeName: 'Sheet Pan Chicken',
        prepTime: 25,
        calories: 520,
        servings: 4,
        ingredients: ['chicken thighs', 'vegetables', 'olive oil', 'herbs'],
        tags: ['one-pan', 'easy-cleanup'],
      },
      // Day 2
      {
        day: 2,
        mealType: 'breakfast',
        recipeName: 'Avocado Toast',
        prepTime: 10,
        calories: 280,
        servings: 4,
        ingredients: ['bread', 'avocado', 'eggs', 'tomatoes'],
        tags: ['quick', 'healthy'],
      },
      {
        day: 2,
        mealType: 'lunch',
        recipeName: 'Quick Pasta Salad',
        prepTime: 20,
        calories: 420,
        servings: 4,
        ingredients: ['pasta', 'vegetables', 'dressing', 'cheese'],
        tags: ['make-ahead', 'cold-lunch'],
      },
      {
        day: 2,
        mealType: 'dinner',
        recipeName: 'Stir Fry Vegetables',
        prepTime: 20,
        calories: 480,
        servings: 4,
        ingredients: ['mixed vegetables', 'rice', 'soy sauce', 'ginger'],
        tags: ['quick', 'one-pan'],
      },
      // Day 3-7 (abbreviated for space)
      {
        day: 3,
        mealType: 'breakfast',
        recipeName: 'Smoothie Bowl',
        prepTime: 10,
        calories: 350,
        servings: 4,
        tags: ['healthy', 'quick'],
      },
      {
        day: 3,
        mealType: 'lunch',
        recipeName: 'Turkey Sandwich',
        prepTime: 10,
        calories: 400,
        servings: 4,
        tags: ['quick', 'classic'],
      },
      {
        day: 3,
        mealType: 'dinner',
        recipeName: '15-Minute Tacos',
        prepTime: 15,
        calories: 500,
        servings: 4,
        tags: ['quick', 'family-favorite'],
      },
    ],
  },
  {
    id: 'family-favorites',
    name: 'Family Favorites',
    description: 'Crowd-pleasing recipes that kids and adults love. Mix of comfort foods and fun meals!',
    category: 'family',
    imageUrl: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0',
    duration: 7,
    totalMeals: 21,
    estimatedCost: 150,
    avgPrepTime: 45,
    tags: ['Kid-Friendly', 'Comfort Food', 'Family-Style', 'Popular'],
    dietaryInfo: {
      vegetarian: false,
      nutFree: true,
    },
    meals: [
      // Day 1
      {
        day: 1,
        mealType: 'breakfast',
        recipeName: 'Pancake Stack',
        prepTime: 20,
        calories: 380,
        servings: 4,
        ingredients: ['flour', 'eggs', 'milk', 'syrup', 'butter'],
        tags: ['weekend', 'kids-love'],
      },
      {
        day: 1,
        mealType: 'lunch',
        recipeName: 'Mac & Cheese',
        prepTime: 30,
        calories: 520,
        servings: 4,
        ingredients: ['pasta', 'cheese', 'milk', 'butter'],
        tags: ['comfort-food', 'classic'],
      },
      {
        day: 1,
        mealType: 'dinner',
        recipeName: 'Spaghetti Bolognese',
        prepTime: 45,
        calories: 580,
        servings: 4,
        ingredients: ['spaghetti', 'ground beef', 'tomato sauce', 'herbs'],
        tags: ['italian', 'hearty'],
      },
      // Day 2
      {
        day: 2,
        mealType: 'breakfast',
        recipeName: 'French Toast',
        prepTime: 15,
        calories: 320,
        servings: 4,
        tags: ['sweet', 'kids-favorite'],
      },
      {
        day: 2,
        mealType: 'lunch',
        recipeName: 'Chicken Nuggets',
        prepTime: 25,
        calories: 450,
        servings: 4,
        tags: ['kid-approved', 'crispy'],
      },
      {
        day: 2,
        mealType: 'dinner',
        recipeName: 'Pizza Night',
        prepTime: 40,
        calories: 600,
        servings: 4,
        tags: ['fun', 'customizable'],
      },
    ],
  },
  {
    id: 'budget-friendly',
    name: 'Budget Friendly',
    description: 'Delicious meals that won\'t break the bank. Smart shopping and affordable ingredients!',
    category: 'budget',
    imageUrl: 'https://images.unsplash.com/photo-1543353071-873f17a7a088',
    duration: 7,
    totalMeals: 21,
    estimatedCost: 80,
    avgPrepTime: 35,
    tags: ['Economical', 'Value', 'Budget-Conscious', 'Affordable'],
    dietaryInfo: {
      vegetarian: false,
      nutFree: true,
    },
    meals: [
      // Day 1
      {
        day: 1,
        mealType: 'breakfast',
        recipeName: 'Egg & Toast',
        prepTime: 10,
        calories: 280,
        servings: 4,
        ingredients: ['eggs', 'bread', 'butter'],
        tags: ['simple', 'cheap'],
      },
      {
        day: 1,
        mealType: 'lunch',
        recipeName: 'Bean & Rice Bowl',
        prepTime: 25,
        calories: 420,
        servings: 4,
        ingredients: ['rice', 'black beans', 'salsa', 'cheese'],
        tags: ['filling', 'economical'],
      },
      {
        day: 1,
        mealType: 'dinner',
        recipeName: 'Lentil Soup',
        prepTime: 40,
        calories: 380,
        servings: 6,
        ingredients: ['lentils', 'vegetables', 'broth', 'herbs'],
        tags: ['hearty', 'nutritious'],
      },
      // Day 2
      {
        day: 2,
        mealType: 'breakfast',
        recipeName: 'Oatmeal',
        prepTime: 10,
        calories: 260,
        servings: 4,
        tags: ['healthy', 'filling'],
      },
      {
        day: 2,
        mealType: 'lunch',
        recipeName: 'PB&J Sandwich',
        prepTime: 5,
        calories: 380,
        servings: 4,
        tags: ['classic', 'quick'],
      },
      {
        day: 2,
        mealType: 'dinner',
        recipeName: 'Vegetable Stir Fry',
        prepTime: 30,
        calories: 420,
        servings: 4,
        tags: ['healthy', 'colorful'],
      },
    ],
  },
  {
    id: 'healthy-balanced',
    name: 'Healthy & Balanced',
    description: 'Nutritionally optimized meals with balanced macros. Feel your best every day!',
    category: 'healthy',
    imageUrl: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061',
    duration: 7,
    totalMeals: 21,
    estimatedCost: 140,
    avgPrepTime: 40,
    tags: ['Nutritious', 'Balanced', 'Whole Foods', 'Clean Eating'],
    dietaryInfo: {
      vegetarian: false,
      glutenFree: false,
      dairyFree: false,
    },
    meals: [
      // Day 1
      {
        day: 1,
        mealType: 'breakfast',
        recipeName: 'Greek Yogurt Parfait',
        prepTime: 10,
        calories: 320,
        servings: 4,
        ingredients: ['greek yogurt', 'granola', 'berries', 'honey'],
        tags: ['protein-rich', 'probiotic'],
      },
      {
        day: 1,
        mealType: 'lunch',
        recipeName: 'Quinoa Buddha Bowl',
        prepTime: 35,
        calories: 480,
        servings: 4,
        ingredients: ['quinoa', 'chickpeas', 'vegetables', 'tahini'],
        tags: ['plant-based', 'colorful'],
      },
      {
        day: 1,
        mealType: 'dinner',
        recipeName: 'Grilled Salmon & Veggies',
        prepTime: 30,
        calories: 520,
        servings: 4,
        ingredients: ['salmon', 'asparagus', 'sweet potato', 'lemon'],
        tags: ['omega-3', 'lean-protein'],
      },
      // Day 2
      {
        day: 2,
        mealType: 'breakfast',
        recipeName: 'Green Smoothie',
        prepTime: 5,
        calories: 280,
        servings: 4,
        tags: ['detox', 'energizing'],
      },
      {
        day: 2,
        mealType: 'lunch',
        recipeName: 'Kale Caesar Salad',
        prepTime: 20,
        calories: 420,
        servings: 4,
        tags: ['superfood', 'fresh'],
      },
      {
        day: 2,
        mealType: 'dinner',
        recipeName: 'Turkey Meatballs',
        prepTime: 40,
        calories: 480,
        servings: 4,
        tags: ['lean', 'protein-packed'],
      },
    ],
  },
];

// Helper function to filter templates by dietary preferences
export const filterTemplatesByDiet = (
  templates: MealPlanTemplate[],
  dietaryPrefs: {
    vegetarian?: boolean;
    vegan?: boolean;
    glutenFree?: boolean;
    dairyFree?: boolean;
    nutFree?: boolean;
  }
): MealPlanTemplate[] => {
  return templates.filter(template => {
    if (dietaryPrefs.vegetarian && !template.dietaryInfo.vegetarian) {
      return false;
    }
    if (dietaryPrefs.vegan && !template.dietaryInfo.vegan) {
      return false;
    }
    if (dietaryPrefs.glutenFree && !template.dietaryInfo.glutenFree) {
      return false;
    }
    if (dietaryPrefs.dairyFree && !template.dietaryInfo.dairyFree) {
      return false;
    }
    if (dietaryPrefs.nutFree && !template.dietaryInfo.nutFree) {
      return false;
    }
    return true;
  });
};

// Helper function to apply template to a meal plan
export const applyTemplateToMealPlan = (
  template: MealPlanTemplate,
  startDate: Date
): any => {
  const mealPlan = {
    id: `plan-${Date.now()}`,
    name: `${template.name} - ${startDate.toLocaleDateString()}`,
    description: template.description,
    startDate: startDate.toISOString(),
    endDate: new Date(
      startDate.getTime() + (template.duration - 1) * 24 * 60 * 60 * 1000
    ).toISOString(),
    templateId: template.id,
    meals: template.meals.map(meal => ({
      ...meal,
      date: new Date(
        startDate.getTime() + (meal.day - 1) * 24 * 60 * 60 * 1000
      ).toISOString(),
    })),
    estimatedCost: template.estimatedCost,
    totalMeals: template.totalMeals,
    tags: template.tags,
  };

  return mealPlan;
};