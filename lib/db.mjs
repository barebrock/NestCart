// lib/db.mjs — Database layer (better-sqlite3, synchronous)
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'data', 'nestcart.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(DB_PATH);

// WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── HOUSES ─────────────────────────────────────────────────────
export function getHouses() {
  return db.prepare('SELECT * FROM houses ORDER BY name').all();
}

export function getHouse(id) {
  return db.prepare('SELECT * FROM houses WHERE id = ?').get(id);
}

export function createHouse({ name, headcount, address, notes = '' }) {
  const result = db.prepare(
    'INSERT INTO houses (name, headcount, address, notes) VALUES (?, ?, ?, ?)'
  ).run(name, headcount, address, notes);
  return result.lastInsertRowid;
}

export function updateHouse(id, { name, headcount, address, notes }) {
  db.prepare(
    'UPDATE houses SET name = ?, headcount = ?, address = ?, notes = ? WHERE id = ?'
  ).run(name, headcount, address, notes, id);
}

export function deleteHouse(id) {
  db.prepare('DELETE FROM houses WHERE id = ?').run(id);
}

// ── INGREDIENTS ────────────────────────────────────────────────
export function getIngredients() {
  return db.prepare('SELECT * FROM ingredients ORDER BY name').all();
}

export function getIngredient(id) {
  return db.prepare('SELECT * FROM ingredients WHERE id = ?').get(id);
}

export function getIngredientsByCategory() {
  const rows = db.prepare('SELECT * FROM ingredients ORDER BY category, name').all();
  const grouped = {};
  for (const r of rows) {
    const cat = r.category || 'Other';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(r);
  }
  return grouped;
}

export function createIngredient({ name, unit, category = '' }) {
  const result = db.prepare(
    'INSERT INTO ingredients (name, unit, category) VALUES (?, ?, ?)'
  ).run(name, unit, category);
  return result.lastInsertRowid;
}

// ── RECIPES ────────────────────────────────────────────────────
export function getRecipes() {
  return db.prepare(`
    SELECT r.*, COUNT(ri.id) as ingredient_count
    FROM recipes r
    LEFT JOIN recipe_ingredients ri ON r.id = ri.recipe_id
    GROUP BY r.id
    ORDER BY r.name
  `).all();
}

export function getRecipe(id) {
  const recipe = db.prepare('SELECT * FROM recipes WHERE id = ?').get(id);
  if (!recipe) return null;
  recipe.ingredients = db.prepare(`
    SELECT ri.*, i.name, i.unit, i.category
    FROM recipe_ingredients ri
    JOIN ingredients i ON ri.ingredient_id = i.id
    WHERE ri.recipe_id = ?
    ORDER BY i.category, i.name
  `).all(id);
  return recipe;
}

export function createRecipe({ name, meal_type, category, description = '' }) {
  const result = db.prepare(
    'INSERT INTO recipes (name, meal_type, category, description) VALUES (?, ?, ?, ?)'
  ).run(name, meal_type, category, description);
  return result.lastInsertRowid;
}

export function updateRecipe(id, { name, meal_type, category, description }) {
  db.prepare(
    'UPDATE recipes SET name = ?, meal_type = ?, category = ?, description = ? WHERE id = ?'
  ).run(name, meal_type, category, description, id);
}

export function deleteRecipe(id) {
  db.prepare('DELETE FROM recipe_ingredients WHERE recipe_id = ?').run(id);
  db.prepare('DELETE FROM recipes WHERE id = ?').run(id);
}

// ── RECIPE INGREDIENTS ─────────────────────────────────────────
export function addRecipeIngredient({ recipe_id, ingredient_id, quantity }) {
  db.prepare(
    `INSERT OR REPLACE INTO recipe_ingredients (recipe_id, ingredient_id, quantity)
     VALUES (?, ?, ?)`
  ).run(recipe_id, ingredient_id, quantity);
}

export function removeRecipeIngredient(recipe_id, ingredient_id) {
  db.prepare(
    'DELETE FROM recipe_ingredients WHERE recipe_id = ? AND ingredient_id = ?'
  ).run(recipe_id, ingredient_id);
}

// ── MEAL PLANS ─────────────────────────────────────────────────
export function getMealPlans(houseId) {
  return db.prepare(`
    SELECT mp.*, h.name as house_name, h.headcount
    FROM meal_plans mp
    JOIN houses h ON mp.house_id = h.id
    WHERE mp.house_id = ?
    ORDER BY mp.week_start DESC
  `).all(houseId);
}

export function getActiveMealPlan(houseId) {
  return db.prepare(`
    SELECT mp.*, h.name as house_name, h.headcount
    FROM meal_plans mp
    JOIN houses h ON mp.house_id = h.id
    WHERE mp.house_id = ? AND mp.status = 'active'
    ORDER BY mp.week_start DESC
    LIMIT 1
  `).get(houseId);
}

export function getMealPlan(id) {
  const plan = db.prepare('SELECT * FROM meal_plans WHERE id = ?').get(id);
  if (!plan) return null;
  plan.entries = db.prepare(`
    SELECT mpe.*, r.name as recipe_name, r.meal_type, r.category
    FROM meal_plan_entries mpe
    JOIN recipes r ON mpe.recipe_id = r.id
    WHERE mpe.meal_plan_id = ?
    ORDER BY mpe.day_of_week, mpe.meal_type
  `).all(id);
  return plan;
}

export function createMealPlan({ house_id, week_start, week_end, name = '' }) {
  const result = db.prepare(
    `INSERT INTO meal_plans (house_id, week_start, week_end, name, status)
     VALUES (?, ?, ?, ?, 'draft')`
  ).run(house_id, week_start, week_end, name);
  return result.lastInsertRowid;
}

export function activateMealPlan(id) {
  // Deactivate other plans for this house first
  const plan = db.prepare('SELECT house_id FROM meal_plans WHERE id = ?').get(id);
  db.prepare("UPDATE meal_plans SET status = 'archived' WHERE house_id = ? AND id != ?").run(plan.house_id, id);
  db.prepare("UPDATE meal_plans SET status = 'active' WHERE id = ?").run(id);
}

export function addMealPlanEntry({ meal_plan_id, recipe_id, day_of_week, meal_type, servings_override = null }) {
  const result = db.prepare(
    `INSERT INTO meal_plan_entries (meal_plan_id, recipe_id, day_of_week, meal_type, servings_override)
     VALUES (?, ?, ?, ?, ?)`
  ).run(meal_plan_id, recipe_id, day_of_week, meal_type, servings_override);
  return result.lastInsertRowid;
}

export function removeMealPlanEntry(id) {
  db.prepare('DELETE FROM meal_plan_entries WHERE id = ?').run(id);
}

export function deleteMealPlan(id) {
  db.prepare('DELETE FROM meal_plan_entries WHERE meal_plan_id = ?').run(id);
  db.prepare('DELETE FROM shopping_lists WHERE meal_plan_id = ?').run(id);
  db.prepare('DELETE FROM meal_plans WHERE id = ?').run(id);
}

// ── SHOPPING LISTS ─────────────────────────────────────────────
export function getShoppingList(id) {
  const list = db.prepare(`
    SELECT sl.*, h.name as house_name, h.headcount
    FROM shopping_lists sl
    JOIN houses h ON sl.house_id = h.id
    WHERE sl.id = ?
  `).get(id);
  if (!list) return null;
  list.items = db.prepare(`
    SELECT si.*, i.name as ingredient_name, i.unit, i.category
    FROM shopping_items si
    JOIN ingredients i ON si.ingredient_id = i.id
    WHERE si.shopping_list_id = ?
    ORDER BY i.category, i.name
  `).all(id);
  return list;
}

export function getActiveShoppingList(houseId) {
  return db.prepare(`
    SELECT sl.* FROM shopping_lists sl
    WHERE sl.house_id = ? AND sl.status = 'active'
    ORDER BY sl.created_at DESC LIMIT 1
  `).get(houseId);
}

export function generateShoppingList({ meal_plan_id, house_id }) {
  const plan = db.prepare('SELECT * FROM meal_plans WHERE id = ?').get(meal_plan_id);
  const house = db.prepare('SELECT * FROM houses WHERE id = ?').get(house_id);

  // Calculate ingredients: recipe_ingredient quantity × servings needed
  const rawItems = db.prepare(`
    SELECT
      ri.ingredient_id,
      SUM(ri.quantity * COALESCE(mpe.servings_override, ?)) as total_quantity
    FROM meal_plan_entries mpe
    JOIN recipe_ingredients ri ON mpe.recipe_id = ri.recipe_id
    WHERE mpe.meal_plan_id = ?
    GROUP BY ri.ingredient_id
    ORDER BY ri.ingredient_id
  `).all(headcount, meal_plan_id);

  // Create shopping list
  const result = db.prepare(
    `INSERT INTO shopping_lists (meal_plan_id, house_id, status)
     VALUES (?, ?, 'active')`
  ).run(meal_plan_id, house_id);
  const listId = result.lastInsertRowid;

  // Create items
  const insertItem = db.prepare(
    'INSERT INTO shopping_items (shopping_list_id, ingredient_id, quantity_needed) VALUES (?, ?, ?)'
  );
  for (const item of rawItems) {
    insertItem.run(listId, item.ingredient_id, Math.ceil(item.total_quantity * 10) / 10);
  }

  return listId;
}

export function toggleShoppingItem(itemId) {
  db.prepare(
    'UPDATE shopping_items SET checked = NOT checked WHERE id = ?'
  ).run(itemId);
}

export function updateShoppingItem(itemId, quantity) {
  db.prepare(
    'UPDATE shopping_items SET quantity_needed = ? WHERE id = ?'
  ).run(quantity, itemId);
}

export function removeShoppingItem(itemId) {
  db.prepare(
    'DELETE FROM shopping_items WHERE id = ?'
  ).run(itemId);
}

export function addCustomShoppingItem({ shopping_list_id, ingredient_id, quantity }) {
  db.prepare(
    'INSERT INTO shopping_items (shopping_list_id, ingredient_id, quantity_needed, checked) VALUES (?, ?, ?, 0)'
  ).run(shopping_list_id, ingredient_id, quantity);
}

export function completeShoppingList(id) {
  db.prepare("UPDATE shopping_lists SET status = 'completed', completed_at = datetime('now') WHERE id = ?").run(id);
}

// ── DELIVERIES ─────────────────────────────────────────────────
export function getDeliveries(houseId) {
  return db.prepare(`
    SELECT d.* FROM deliveries d
    WHERE d.house_id = ?
    ORDER BY d.delivered_at DESC
  `).all(houseId);
}

export function getDelivery(id) {
  const delivery = db.prepare('SELECT * FROM deliveries WHERE id = ?').get(id);
  if (!delivery) return null;
  delivery.items = db.prepare(`
    SELECT dli.*, i.name as ingredient_name, i.unit
    FROM delivery_line_items dli
    JOIN ingredients i ON dli.ingredient_id = i.id
    WHERE dli.delivery_id = ?
  `).all(id);
  return delivery;
}

export function createDelivery({ house_id, delivered_by, notes = '' }) {
  const result = db.prepare(
    `INSERT INTO deliveries (house_id, delivered_by, delivered_at, notes)
     VALUES (?, ?, datetime('now'), ?)`
  ).run(house_id, delivered_by, notes);
  return result.lastInsertRowid;
}

export function addDeliveryItem({ delivery_id, ingredient_id, quantity_received, unit, price }) {
  db.prepare(
    `INSERT INTO delivery_line_items (delivery_id, ingredient_id, quantity_received, unit, price)
     VALUES (?, ?, ?, ?, ?)`
  ).run(delivery_id, ingredient_id, quantity_received, unit, price || null);
}

export function deleteDelivery(id) {
  db.prepare('DELETE FROM delivery_line_items WHERE delivery_id = ?').run(id);
  db.prepare('DELETE FROM deliveries WHERE id = ?').run(id);
}

export default db;
