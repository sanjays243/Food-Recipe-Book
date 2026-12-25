import { Router } from 'express';
import { pool } from '../db.js';
import { slugify } from '../utils/slugify.js';
const router = Router();
function formatCategory(row) {
    return {
        _id: String(row.id),
        name: row.name,
        slug: row.slug,
        description: row.description || '',
        imageUrl: row.imageUrl || '',
        parentCategory: row.parentCategoryId ? String(row.parentCategoryId) : null,
        isDefault: Boolean(row.isDefault),
        recipeCount: row.recipeCount !== undefined ? Number(row.recipeCount) : 0,
    };
}
function formatRecipeSummary(row) {
    return {
        _id: String(row.id),
        title: row.title,
        slug: row.slug,
        description: row.description || '',
        imageUrl: row.imageUrl || '',
        category: row.categoryName
            ? { _id: String(row.categoryId), name: row.categoryName, slug: row.categorySlug }
            : String(row.categoryId),
        prepTimeMinutes: Number(row.prepTimeMinutes) || 0,
        cookTimeMinutes: Number(row.cookTimeMinutes) || 0,
        totalTimeMinutes: Number(row.totalTimeMinutes) || 0,
        difficulty: row.difficulty,
        servings: Number(row.servings) || 2,
        cuisine: row.cuisine || 'Homemade',
        isFavourite: Boolean(row.isFavourite),
        isBookmarked: Boolean(row.isBookmarked),
        viewCount: Number(row.viewCount) || 0,
        lastViewedAt: row.lastViewedAt,
        createdAt: row.createdAt,
    };
}
// GET /api/v1/categories
router.get('/', async (_req, res) => {
    try {
        const [rows] = await pool.query(`
      SELECT c.*, COUNT(r.id) AS recipeCount
      FROM categories c
      LEFT JOIN recipes r ON r.categoryId = c.id
      GROUP BY c.id
      ORDER BY c.isDefault DESC, c.name ASC
    `);
        res.json(rows.map(formatCategory));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load categories', error: String(err) });
    }
});
// GET /api/v1/categories/:slug
router.get('/:slug', async (req, res) => {
    try {
        const [catRows] = await pool.query('SELECT * FROM categories WHERE slug = ?', [req.params.slug]);
        if (catRows.length === 0)
            return res.status(404).json({ message: 'Category not found' });
        const cat = catRows[0];
        const [subRows] = await pool.query('SELECT * FROM categories WHERE parentCategoryId = ?', [cat.id]);
        const [recRows] = await pool.query(`SELECT r.*, c.name AS categoryName, c.slug AS categorySlug
       FROM recipes r
       JOIN categories c ON c.id = r.categoryId
       WHERE r.categoryId = ?
       ORDER BY r.createdAt DESC`, [cat.id]);
        res.json({
            category: formatCategory(cat),
            subcategories: subRows.map(formatCategory),
            recipes: recRows.map(formatRecipeSummary),
        });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load category', error: String(err) });
    }
});
// POST /api/v1/categories
router.post('/', async (req, res) => {
    try {
        const { name, description, imageUrl, parentCategory } = req.body;
        if (!name || !String(name).trim()) {
            return res.status(400).json({ message: 'Category name is required' });
        }
        const slug = slugify(name);
        const [result] = await pool.query(`INSERT INTO categories (name, slug, description, imageUrl, parentCategoryId, isDefault)
       VALUES (?, ?, ?, ?, ?, FALSE)`, [String(name).trim(), slug, description || '', imageUrl || '', parentCategory ? Number(parentCategory) : null]);
        const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
        res.status(201).json(formatCategory(rows[0]));
    }
    catch (err) {
        const msg = String(err);
        if (msg.includes('ER_DUP_ENTRY')) {
            return res.status(409).json({ message: 'A category with this name already exists' });
        }
        res.status(500).json({ message: 'Failed to create category', error: msg });
    }
});
// PUT /api/v1/categories/:id
router.put('/:id', async (req, res) => {
    try {
        const { name, description, imageUrl, parentCategory } = req.body;
        const [existing] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        if (existing.length === 0)
            return res.status(404).json({ message: 'Category not found' });
        const curr = existing[0];
        const newName = name !== undefined ? String(name).trim() : curr.name;
        const newSlug = name !== undefined ? slugify(name) : curr.slug;
        await pool.query(`UPDATE categories SET name = ?, slug = ?, description = ?, imageUrl = ?, parentCategoryId = ? WHERE id = ?`, [
            newName,
            newSlug,
            description !== undefined ? description : curr.description,
            imageUrl !== undefined ? imageUrl : curr.imageUrl,
            parentCategory !== undefined ? (parentCategory ? Number(parentCategory) : null) : curr.parentCategoryId,
            req.params.id,
        ]);
        const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
        res.json(formatCategory(rows[0]));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to update category', error: String(err) });
    }
});
// DELETE /api/v1/categories/:id
router.delete('/:id', async (req, res) => {
    try {
        const catId = Number(req.params.id);
        const [otherRows] = await pool.query('SELECT id FROM categories WHERE slug = ? AND id != ?', ['other-foods', catId]);
        const targetId = req.query.reassignTo ? Number(req.query.reassignTo) : otherRows[0]?.id;
        if (targetId) {
            await pool.query('UPDATE recipes SET categoryId = ? WHERE categoryId = ?', [targetId, catId]);
        }
        const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [catId]);
        if (result.affectedRows === 0)
            return res.status(404).json({ message: 'Category not found' });
        res.json({ message: 'Category deleted' });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to delete category', error: String(err) });
    }
});
export default router;
