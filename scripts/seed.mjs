#!/usr/bin/env node
// scripts/seed.mjs — Seed database with houses, ingredients, recipes
import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'nestcart.db');
const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');

// ── HOUSES ─────────────────────────────────────────────────────
const houses = db.prepare('SELECT COUNT(*) as count FROM houses').get();
if (houses.count > 0) {
  console.log('⏭️  Houses already seeded, skipping.');
} else {
  const insertHouse = db.prepare('INSERT INTO houses (name, headcount, address) VALUES (?, ?, ?)');
  insertHouse.run('Cashman', 8, '');
  insertHouse.run('Bellair', 6, '');
  insertHouse.run('Grandview', 8, '');
  console.log('✅ Seeded 3 houses: Cashman (8), Bellair (6), Grandview (8)');
}

// ── INGREDIENTS ────────────────────────────────────────────────
const ingrCount = db.prepare('SELECT COUNT(*) as count FROM ingredients').get();
if (ingrCount.count > 0) {
  console.log('⏭️  Ingredients already seeded, skipping.');
} else {
  const insertIngr = db.prepare('INSERT INTO ingredients (name, unit, category) VALUES (?, ?, ?)');

  const ingredients = [
    // Proteins
    ['Ground Beef', 'lbs', 'Protein'],
    ['Chicken Breast', 'lbs', 'Protein'],
    ['Chicken Thighs', 'lbs', 'Protein'],
    ['Ground Turkey', 'lbs', 'Protein'],
    ['Pork Chops', 'lbs', 'Protein'],
    ['Hot Dogs', 'each', 'Protein'],
    ['Eggs', 'dozen', 'Protein'],
    ['Tuna (canned)', 'cans', 'Protein'],
    ['Bacon', 'lbs', 'Protein'],
    ['Sausage', 'lbs', 'Protein'],
    // Dairy
    ['Milk (gallon)', 'gallons', 'Dairy'],
    ['Cheddar Cheese', 'lbs', 'Dairy'],
    ['Mozzarella Cheese', 'lbs', 'Dairy'],
    ['Butter', 'lbs', 'Dairy'],
    ['Yogurt', 'cups', 'Dairy'],
    ['Cream Cheese', 'blocks', 'Dairy'],
    ['Sour Cream', 'cups', 'Dairy'],
    // Produce
    ['Onions', 'lbs', 'Produce'],
    ['Garlic', 'heads', 'Produce'],
    ['Potatoes', 'lbs', 'Produce'],
    ['Tomatoes', 'lbs', 'Produce'],
    ['Lettuce', 'heads', 'Produce'],
    ['Carrots', 'lbs', 'Produce'],
    ['Bell Peppers', 'each', 'Produce'],
    ['Bananas', 'lbs', 'Produce'],
    ['Apples', 'lbs', 'Produce'],
    ['Broccoli', 'lbs', 'Produce'],
    ['Green Beans', 'lbs', 'Produce'],
    ['Spinach', 'bags', 'Produce'],
    ['Corn', 'cans', 'Produce'],
    ['Celery', 'bunches', 'Produce'],
    ['Lemons', 'each', 'Produce'],
    // Pantry
    ['Rice', 'lbs', 'Pantry'],
    ['Pasta (spaghetti)', 'lbs', 'Pantry'],
    ['Pasta (penne)', 'lbs', 'Pantry'],
    ['Bread', 'loaves', 'Pantry'],
    ['Flour', 'lbs', 'Pantry'],
    ['Sugar', 'lbs', 'Pantry'],
    ['Salt', 'containers', 'Pantry'],
    ['Black Pepper', 'containers', 'Pantry'],
    ['Olive Oil', 'bottles', 'Pantry'],
    ['Spaghetti Sauce (jar)', 'jars', 'Pantry'],
    ['Taco Shells', 'boxes', 'Pantry'],
    ['Taco Seasoning', 'packets', 'Pantry'],
    ['Tortillas (flour)', 'packs', 'Pantry'],
    ['Tortillas (corn)', 'packs', 'Pantry'],
    ['Black Beans (canned)', 'cans', 'Pantry'],
    ['Kidney Beans (canned)', 'cans', 'Pantry'],
    ['Diced Tomatoes (canned)', 'cans', 'Pantry'],
    ['Chicken Broth', 'cans', 'Pantry'],
    ['Cereal', 'boxes', 'Pantry'],
    ['Oatmeal', 'containers', 'Pantry'],
    ['Peanut Butter', 'jars', 'Pantry'],
    ['Jelly', 'jars', 'Pantry'],
    ['Mayonnaise', 'jars', 'Pantry'],
    ['Ketchup', 'bottles', 'Pantry'],
    ['Mustard', 'bottles', 'Pantry'],
    // Frozen
    ['Frozen Pizza', 'each', 'Frozen'],
    ['Frozen Vegetables (mixed)', 'bags', 'Frozen'],
    ['Frozen Waffles', 'boxes', 'Frozen'],
    ['Ice Cream', 'containers', 'Frozen'],
    ['Frozen Chicken Nuggets', 'bags', 'Frozen'],
    // Snacks / Misc
    ['Chips', 'bags', 'Snacks'],
    ['Crackers', 'boxes', 'Snacks'],
    ['Cookies', 'packages', 'Snacks'],
    ['Juice', 'gallons', 'Snacks'],
    ['Paper Towels', 'rolls', 'Misc'],
    ['Toilet Paper', 'rolls', 'Misc'],
    ['Trash Bags', 'boxes', 'Misc'],
    ['Dish Soap', 'bottles', 'Misc'],
  ];

  for (const [name, unit, category] of ingredients) {
    insertIngr.run(name, unit, category);
  }
  console.log(`✅ Seeded ${ingredients.length} ingredients`);
}

// ── RECIPES ────────────────────────────────────────────────────
const recipeCount = db.prepare('SELECT COUNT(*) as count FROM recipes').get();
if (recipeCount.count > 0) {
  console.log('⏭️  Recipes already seeded, skipping.');
} else {
  const insertRecipe = db.prepare('INSERT INTO recipes (name, meal_type, category, description) VALUES (?, ?, ?, ?)');
  const insertRI = db.prepare('INSERT OR IGNORE INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES (?, ?, ?)');

  function getIngrId(name) {
    return db.prepare('SELECT id FROM ingredients WHERE name = ?').get(name).id;
  }

  function addRecipe(name, mealType, category, desc, ingredients) {
    // ingredients: [[name, qty], ...]
    const result = insertRecipe.run(name, mealType, category, desc);
    const rid = result.lastInsertRowid;
    for (const [iname, qty] of ingredients) {
      const iid = getIngrId(iname);
      insertRI.run(rid, iid, qty);
    }
    console.log(`  + ${name} (${ingredients.length} ingredients)`);
  }

  // BREAKFAST
  addRecipe('Scrambled Eggs & Toast', 'breakfast', 'Easy',
    'Classic scrambled eggs with toast',
    [['Eggs', 0.25], ['Bread', 0.2], ['Butter', 0.02]]);

  addRecipe('Pancakes', 'breakfast', 'Easy',
    'Fluffy pancakes with syrup',
    [['Flour', 0.15], ['Eggs', 0.1], ['Milk (gallon)', 0.02], ['Sugar', 0.02]]);

  addRecipe('Oatmeal & Fruit', 'breakfast', 'Easy',
    'Hot oatmeal with sliced bananas',
    [['Oatmeal', 0.1], ['Bananas', 0.5], ['Milk (gallon)', 0.01]]);

  addRecipe('Frozen Waffles', 'breakfast', 'Easy',
    'Quick waffles from freezer',
    [['Frozen Waffles', 0.12]]);

  addRecipe('Cereal & Milk', 'breakfast', 'Easy',
    '',
    [['Cereal', 0.1], ['Milk (gallon)', 0.02]]);

  // LUNCH
  addRecipe('Grilled Cheese & Soup', 'lunch', 'Easy',
    'Classic grilled cheese with canned soup',
    [['Bread', 0.2], ['Cheddar Cheese', 0.05], ['Butter', 0.02]]);

  addRecipe('PB&J Sandwich', 'lunch', 'Easy',
    '',
    [['Bread', 0.2], ['Peanut Butter', 0.03], ['Jelly', 0.02]]);

  addRecipe('Chicken Nuggets & Fries', 'lunch', 'Easy',
    'Oven-baked nuggets with fries',
    [['Frozen Chicken Nuggets', 0.25], ['Frozen Vegetables (mixed)', 0.1]]);

  addRecipe('Tuna Salad Sandwich', 'lunch', 'Easy',
    '',
    [['Tuna (canned)', 0.15], ['Bread', 0.2], ['Mayonnaise', 0.02]]);

  // DINNER
  addRecipe('Spaghetti Bolognese', 'dinner', 'Main',
    'Spaghetti with ground beef meat sauce',
    [['Pasta (spaghetti)', 0.25], ['Ground Beef', 0.2], ['Spaghetti Sauce (jar)', 0.15], ['Onions', 0.05], ['Garlic', 0.02]]);

  addRecipe('Taco Night', 'dinner', 'Main',
    'Tacos with seasoned ground beef',
    [['Ground Beef', 0.2], ['Taco Shells', 0.15], ['Taco Seasoning', 0.05], ['Cheddar Cheese', 0.03], ['Lettuce', 0.05], ['Tomatoes', 0.1], ['Sour Cream', 0.03]]);

  addRecipe('Chicken & Rice', 'dinner', 'Main',
    'Baked chicken with rice and vegetables',
    [['Chicken Breast', 0.2], ['Rice', 0.15], ['Broccoli', 0.1], ['Butter', 0.02]]);

  addRecipe('Meatloaf & Mashed Potatoes', 'dinner', 'Main',
    'Classic meatloaf with mashed potatoes',
    [['Ground Beef', 0.2], ['Bread', 0.05], ['Eggs', 0.05], ['Potatoes', 0.3], ['Butter', 0.03], ['Milk (gallon)', 0.01], ['Onions', 0.03]]);

  addRecipe('Burrito Bowl', 'dinner', 'Main',
    'Rice bowl with beans, chicken, and toppings',
    [['Chicken Breast', 0.2], ['Rice', 0.15], ['Black Beans (canned)', 0.15], ['Cheddar Cheese', 0.03], ['Tortillas (flour)', 0.05], ['Lettuce', 0.05], ['Tomatoes', 0.1]]);

  addRecipe('Hot Dogs & Baked Beans', 'dinner', 'Easy',
    'Quick dinner — hot dogs with baked beans',
    [['Hot Dogs', 0.25], ['Bread', 0.15], ['Kidney Beans (canned)', 0.15], ['Ketchup', 0.02], ['Mustard', 0.01]]);

  addRecipe('Pork Chops & Green Beans', 'dinner', 'Main',
    'Pan-seared pork chops with green beans',
    [['Pork Chops', 0.25], ['Green Beans', 0.15], ['Potatoes', 0.2], ['Butter', 0.02], ['Garlic', 0.01]]);

  addRecipe('Chicken Quesadillas', 'dinner', 'Easy',
    'Cheesy chicken quesadillas',
    [['Chicken Breast', 0.15], ['Tortillas (flour)', 0.15], ['Mozzarella Cheese', 0.05], ['Bell Peppers', 0.1], ['Onions', 0.05]]);

  addRecipe('Frozen Pizza Night', 'dinner', 'Easy',
    'Easy pizza from the freezer',
    [['Frozen Pizza', 0.25]]);

  addRecipe('Pasta & Meatballs', 'dinner', 'Main',
    'Penne pasta with meatballs and sauce',
    [['Pasta (penne)', 0.25], ['Ground Beef', 0.15], ['Spaghetti Sauce (jar)', 0.15], ['Onions', 0.03], ['Garlic', 0.01]]);

  addRecipe('Breakfast for Dinner', 'dinner', 'Easy',
    'Eggs, bacon, toast, and hash browns',
    [['Eggs', 0.25], ['Bacon', 0.1], ['Bread', 0.15], ['Potatoes', 0.2], ['Butter', 0.02]]);

  addRecipe('Chicken Stir Fry', 'dinner', 'Main',
    'Chicken with vegetables and rice',
    [['Chicken Breast', 0.2], ['Rice', 0.15], ['Bell Peppers', 0.15], ['Broccoli', 0.1], ['Onions', 0.05], ['Garlic', 0.02]]);

  console.log('✅ Seeded recipes');
}

db.close();
console.log('🎉 Seed complete!');
