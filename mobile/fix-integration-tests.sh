#!/bin/bash

# Fix recipeDiscoveryToMealPlan.test.ts
FILE1="/Users/lissette/Documents/mobile-unload/mobile/src/features/meals/__tests__/integration/recipeDiscoveryToMealPlan.test.ts"

# Replace incrementRecipeCreated with incrementStat
sed -i '' "s/incrementRecipeCreated('test-user-001')/incrementStat({ userId: 'test-user-001', stat: 'recipesCreated' })/g" "$FILE1"

# Replace incrementMealPlanned with incrementStat
sed -i '' "s/incrementMealPlanned('test-user-001')/incrementStat({ userId: 'test-user-001', stat: 'mealPlansCreated' })/g" "$FILE1"

# Replace incrementRecipeFavorited with incrementStat
sed -i '' "s/incrementRecipeFavorited('test-user-001')/incrementStat({ userId: 'test-user-001', stat: 'favoriteRecipes' })/g" "$FILE1"

# Replace userStats with stats
sed -i '' 's/state\.mealStats\.userStats/state.mealStats.stats/g' "$FILE1"

# Replace stat names
sed -i '' 's/\.recipesFavorited/.favoriteRecipes/g' "$FILE1"
sed -i '' 's/\.recipesDiscovered/.recipesCreated/g' "$FILE1"
sed -i '' 's/\.mealsPlanned/.mealPlansCreated/g' "$FILE1"

echo "Fixed recipeDiscoveryToMealPlan.test.ts"

# Fix shoppingListGeneration.test.ts
FILE2="/Users/lissette/Documents/mobile-unload/mobile/src/features/meals/__tests__/integration/shoppingListGeneration.test.ts"

# Check if file uses mealStatsSlice
if grep -q "from '../../store/mealStatsSlice'" "$FILE2"; then
  sed -i '' "s/incrementShoppingListGenerated('test-user-001')/incrementStat({ userId: 'test-user-001', stat: 'shoppingListsCompleted' })/g" "$FILE2"
  sed -i '' 's/state\.mealStats\.userStats/state.mealStats.stats/g' "$FILE2"
  sed -i '' 's/\.shoppingListsGenerated/.shoppingListsCompleted/g' "$FILE2"
  echo "Fixed shoppingListGeneration.test.ts"
fi

echo "Done!"
