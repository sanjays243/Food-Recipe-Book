import { Router } from 'express';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../db.js';

const router = Router();

function formatIngredient(row: RowDataPacket) {
  return {
    _id: String(row.id),
    name: row.name,
    defaultUnit: row.defaultUnit || 'grams',
    category: row.category || 'General',
    imageUrl: row.imageUrl || '',
    inStockQty: Number(row.inStockQty) || 0,
  };
}

// GET /api/v1/ingredients
router.get('/', async (req, res) => {
  try {
    const q = req.query.q ? String(req.query.q).trim() : '';
    const [rows] = q
      ? await pool.query<RowDataPacket[]>('SELECT * FROM ingredients WHERE name LIKE ? ORDER BY name ASC', [`%${q}%`])
      : await pool.query<RowDataPacket[]>('SELECT * FROM ingredients ORDER BY name ASC');
    res.json(rows.map(formatIngredient));
  } catch (err) {
    res.status(500).json({ message: 'Failed to load ingredients', error: String(err) });
  }
});

// GET /api/v1/ingredients/:id/recipes
router.get('/:id/recipes', async (req, res) => {
  try {
    const [ingRows] = await pool.query<RowDataPacket[]>('SELECT * FROM ingredients WHERE id = ?', [req.params.id]);
    if (ingRows.length === 0) return res.status(404).json({ message: 'Ingredient not found' });
    const ing = ingRows[0];

    const [recRows] = await pool.query<RowDataPacket[]>(
      `SELECT r.*, c.name AS categoryName, c.slug AS categorySlug
       FROM recipes r
       JOIN categories c ON c.id = r.categoryId
       WHERE CAST(r.ingredientGroups AS CHAR) LIKE ?`,
      [`%${ing.name}%`]
    );

    const recipes = recRows.map((r) => ({
      _id: String(r.id),
      title: r.title,
      category: { _id: String(r.categoryId), name: r.categoryName, slug: r.categorySlug },
    }));
    res.json({ ingredient: formatIngredient(ing), recipes });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load recipes for ingredient', error: String(err) });
  }
});

// POST /api/v1/ingredients
router.post('/', async (req, res) => {
  try {
    const { name, defaultUnit, category, imageUrl, inStockQty } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Ingredient name is required' });
    }
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO ingredients (name, defaultUnit, category, imageUrl, inStockQty) VALUES (?, ?, ?, ?, ?)',
      [String(name).trim(), defaultUnit || 'grams', category || 'General', imageUrl || '', Number(inStockQty) || 0]
    );
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM ingredients WHERE id = ?', [result.insertId]);
    res.status(201).json(formatIngredient(rows[0]));
  } catch (err) {
    res.status(500).json({ message: 'Failed to create ingredient', error: String(err) });
  }
});

// PUT /api/v1/ingredients/:id
router.put('/:id', async (req, res) => {
  try {
    const { name, defaultUnit, category } = req.body;
    await pool.query(
      'UPDATE ingredients SET name = COALESCE(?, name), defaultUnit = COALESCE(?, defaultUnit), category = COALESCE(?, category) WHERE id = ?',
      [name, defaultUnit, category, req.params.id]
    );
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM ingredients WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Ingredient not found' });
    res.json(formatIngredient(rows[0]));
  } catch (err) {
    res.status(500).json({ message: 'Failed to update ingredient', error: String(err) });
  }
});

export default router;
