import { Router } from 'express';
import { pool } from '../db.js';
import { slugify } from '../utils/slugify.js';
const router = Router();
function parseJson(val, fallback) {
    if (val === null || val === undefined)
        return fallback;
    if (typeof val === 'string') {
        try {
            return JSON.parse(val);
        }
        catch {
            return fallback;
        }
    }
    return val;
}
function formatRecipe(row) {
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
        tags: parseJson(row.tags, []),
        ingredientGroups: parseJson(row.ingredientGroups, []),
        steps: parseJson(row.steps, []),
        equipment: parseJson(row.equipment, []),
        videoReferences: parseJson(row.videoReferences, []),
        storageInstructions: row.storageInstructions || '',
        shelfLife: row.shelfLife || '',
        requiresRefrigeration: Boolean(row.requiresRefrigeration),
        servingSuggestions: row.servingSuggestions || '',
        variations: row.variations || '',
        personalNotes: row.personalNotes || '',
        isFavourite: Boolean(row.isFavourite),
        isBookmarked: Boolean(row.isBookmarked),
        viewCount: Number(row.viewCount) || 0,
        lastViewedAt: row.lastViewedAt,
        createdAt: row.createdAt,
    };
}
async function ensureIngredients(ingredientGroups) {
    if (!Array.isArray(ingredientGroups))
        return;
    for (const group of ingredientGroups) {
        if (!Array.isArray(group.items))
            continue;
        for (const item of group.items) {
            if (!item.name || !item.name.trim())
                continue;
            await pool.query('INSERT IGNORE INTO ingredients (name, defaultUnit, category) VALUES (?, ?, ?)', [item.name.trim(), item.unit || 'grams', 'General']);
        }
    }
}
const SELECT_WITH_CAT = `
  SELECT r.*, c.name AS categoryName, c.slug AS categorySlug
  FROM recipes r
  JOIN categories c ON c.id = r.categoryId
`;
// GET /api/v1/recipes/home
router.get('/home', async (_req, res) => {
    try {
        const [recentlyAdded] = await pool.query(`${SELECT_WITH_CAT} ORDER BY r.createdAt DESC LIMIT 6`);
        const [favourites] = await pool.query(`${SELECT_WITH_CAT} WHERE r.isFavourite = TRUE ORDER BY r.updatedAt DESC LIMIT 6`);
        const [popular] = await pool.query(`${SELECT_WITH_CAT} ORDER BY r.viewCount DESC, r.createdAt DESC LIMIT 6`);
        const [recentlyViewed] = await pool.query(`${SELECT_WITH_CAT} WHERE r.lastViewedAt IS NOT NULL ORDER BY r.lastViewedAt DESC LIMIT 6`);
        const [[{ totalRecipes }]] = await pool.query('SELECT COUNT(*) AS totalRecipes FROM recipes');
        const [[{ totalCategories }]] = await pool.query('SELECT COUNT(*) AS totalCategories FROM categories');
        res.json({
            recentlyAdded: recentlyAdded.map(formatRecipe),
            favourites: favourites.map(formatRecipe),
            popular: popular.map(formatRecipe),
            recentlyViewed: recentlyViewed.map(formatRecipe),
            stats: { totalRecipes: Number(totalRecipes), totalCategories: Number(totalCategories) },
        });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load home feed', error: String(err) });
    }
});
// GET /api/v1/recipes
router.get('/', async (req, res) => {
    try {
        const { q, category, ingredient, cuisine, difficulty, favourite, bookmarked, sort } = req.query;
        const where = [];
        const params = [];
        if (category) {
            where.push('(c.slug = ? OR r.categoryId = ?)');
            params.push(String(category), Number(category) || 0);
        }
        if (cuisine) {
            where.push('r.cuisine LIKE ?');
            params.push(`%${String(cuisine)}%`);
        }
        if (difficulty) {
            where.push('r.difficulty = ?');
            params.push(String(difficulty));
        }
        if (favourite === 'true')
            where.push('r.isFavourite = TRUE');
        if (bookmarked === 'true')
            where.push('r.isBookmarked = TRUE');
        if (ingredient) {
            where.push('CAST(r.ingredientGroups AS CHAR) LIKE ?');
            params.push(`%${String(ingredient)}%`);
        }
        if (q && String(q).trim()) {
            const like = `%${String(q).trim()}%`;
            where.push(`(r.title LIKE ? OR r.description LIKE ? OR r.cuisine LIKE ? OR c.name LIKE ? OR CAST(r.tags AS CHAR) LIKE ? OR CAST(r.ingredientGroups AS CHAR) LIKE ?)`);
            params.push(like, like, like, like, like, like);
        }
        let orderBy = 'r.createdAt DESC';
        if (sort === 'popular')
            orderBy = 'r.viewCount DESC, r.createdAt DESC';
        if (sort === 'title')
            orderBy = 'r.title ASC';
        if (sort === 'time')
            orderBy = 'r.totalTimeMinutes ASC';
        const sql = `${SELECT_WITH_CAT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${orderBy}`;
        const [rows] = await pool.query(sql, params);
        res.json(rows.map(formatRecipe));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load recipes', error: String(err) });
    }
});
// GET /api/v1/recipes/:id
router.get('/:id', async (req, res) => {
    try {
        await pool.query('UPDATE recipes SET viewCount = viewCount + 1, lastViewedAt = NOW() WHERE id = ?', [req.params.id]);
        const [rows] = await pool.query(`${SELECT_WITH_CAT} WHERE r.id = ?`, [req.params.id]);
        if (rows.length === 0)
            return res.status(404).json({ message: 'Recipe not found' });
        res.json(formatRecipe(rows[0]));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load recipe', error: String(err) });
    }
});
// POST /api/v1/recipes
router.post('/', async (req, res) => {
    try {
        const b = req.body;
        if (!b.title || !b.category) {
            return res.status(400).json({ message: 'Recipe title and category are required' });
        }
        const baseSlug = slugify(b.title);
        const [existing] = await pool.query('SELECT id FROM recipes WHERE slug = ?', [baseSlug]);
        const slug = existing.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
        const prep = Number(b.prepTimeMinutes) || 0;
        const cook = Number(b.cookTimeMinutes) || 0;
        await ensureIngredients(b.ingredientGroups || []);
        const [result] = await pool.query(`INSERT INTO recipes (
        title, slug, description, imageUrl, categoryId, prepTimeMinutes, cookTimeMinutes, totalTimeMinutes,
        difficulty, servings, cuisine, tags, ingredientGroups, steps, equipment, videoReferences,
        storageInstructions, shelfLife, requiresRefrigeration, servingSuggestions, variations, personalNotes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            b.title,
            slug,
            b.description || '',
            b.imageUrl || '',
            Number(b.category),
            prep,
            cook,
            prep + cook,
            b.difficulty || 'Easy',
            Number(b.servings) || 2,
            b.cuisine || 'Homemade',
            JSON.stringify(b.tags || []),
            JSON.stringify(b.ingredientGroups || []),
            JSON.stringify(b.steps || []),
            JSON.stringify(b.equipment || []),
            JSON.stringify(b.videoReferences || []),
            b.storageInstructions || '',
            b.shelfLife || '',
            Boolean(b.requiresRefrigeration),
            b.servingSuggestions || '',
            b.variations || '',
            b.personalNotes || '',
        ]);
        const [rows] = await pool.query(`${SELECT_WITH_CAT} WHERE r.id = ?`, [result.insertId]);
        res.status(201).json(formatRecipe(rows[0]));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to create recipe', error: String(err) });
    }
});
// PUT /api/v1/recipes/:id
router.put('/:id', async (req, res) => {
    try {
        const b = req.body;
        const [existing] = await pool.query('SELECT id FROM recipes WHERE id = ?', [req.params.id]);
        if (existing.length === 0)
            return res.status(404).json({ message: 'Recipe not found' });
        const prep = Number(b.prepTimeMinutes) || 0;
        const cook = Number(b.cookTimeMinutes) || 0;
        if (b.ingredientGroups)
            await ensureIngredients(b.ingredientGroups);
        await pool.query(`UPDATE recipes SET
        title = ?, description = ?, imageUrl = ?, categoryId = ?, prepTimeMinutes = ?, cookTimeMinutes = ?,
        totalTimeMinutes = ?, difficulty = ?, servings = ?, cuisine = ?, tags = ?, ingredientGroups = ?,
        steps = ?, equipment = ?, videoReferences = ?, storageInstructions = ?, shelfLife = ?,
        requiresRefrigeration = ?, servingSuggestions = ?, variations = ?, personalNotes = ?
      WHERE id = ?`, [
            b.title,
            b.description || '',
            b.imageUrl || '',
            Number(b.category),
            prep,
            cook,
            prep + cook,
            b.difficulty || 'Easy',
            Number(b.servings) || 2,
            b.cuisine || 'Homemade',
            JSON.stringify(b.tags || []),
            JSON.stringify(b.ingredientGroups || []),
            JSON.stringify(b.steps || []),
            JSON.stringify(b.equipment || []),
            JSON.stringify(b.videoReferences || []),
            b.storageInstructions || '',
            b.shelfLife || '',
            Boolean(b.requiresRefrigeration),
            b.servingSuggestions || '',
            b.variations || '',
            b.personalNotes || '',
            req.params.id,
        ]);
        const [rows] = await pool.query(`${SELECT_WITH_CAT} WHERE r.id = ?`, [req.params.id]);
        res.json(formatRecipe(rows[0]));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to update recipe', error: String(err) });
    }
});
// PATCH /api/v1/recipes/:id/toggle
router.patch('/:id/toggle', async (req, res) => {
    try {
        const { field } = req.body;
        if (field !== 'isFavourite' && field !== 'isBookmarked') {
            return res.status(400).json({ message: 'field must be isFavourite or isBookmarked' });
        }
        const [rows] = await pool.query('SELECT id, isFavourite, isBookmarked FROM recipes WHERE id = ?', [req.params.id]);
        if (rows.length === 0)
            return res.status(404).json({ message: 'Recipe not found' });
        const nextVal = !Boolean(rows[0][field]);
        await pool.query(`UPDATE recipes SET ${field} = ? WHERE id = ?`, [nextVal, req.params.id]);
        const [updated] = await pool.query('SELECT id, isFavourite, isBookmarked FROM recipes WHERE id = ?', [req.params.id]);
        res.json({
            _id: String(updated[0].id),
            isFavourite: Boolean(updated[0].isFavourite),
            isBookmarked: Boolean(updated[0].isBookmarked),
        });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to toggle recipe state', error: String(err) });
    }
});
// POST /api/v1/recipes/:id/duplicate
router.post('/:id/duplicate', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM recipes WHERE id = ?', [req.params.id]);
        if (rows.length === 0)
            return res.status(404).json({ message: 'Recipe not found' });
        const s = rows[0];
        const newTitle = `${s.title} (Copy)`;
        const slug = `${slugify(newTitle)}-${Date.now().toString().slice(-4)}`;
        const [result] = await pool.query(`INSERT INTO recipes (
        title, slug, description, imageUrl, categoryId, prepTimeMinutes, cookTimeMinutes, totalTimeMinutes,
        difficulty, servings, cuisine, tags, ingredientGroups, steps, equipment, videoReferences,
        storageInstructions, shelfLife, requiresRefrigeration, servingSuggestions, variations, personalNotes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            newTitle,
            slug,
            s.description,
            s.imageUrl,
            s.categoryId,
            s.prepTimeMinutes,
            s.cookTimeMinutes,
            s.totalTimeMinutes,
            s.difficulty,
            s.servings,
            s.cuisine,
            typeof s.tags === 'string' ? s.tags : JSON.stringify(s.tags || []),
            typeof s.ingredientGroups === 'string' ? s.ingredientGroups : JSON.stringify(s.ingredientGroups || []),
            typeof s.steps === 'string' ? s.steps : JSON.stringify(s.steps || []),
            typeof s.equipment === 'string' ? s.equipment : JSON.stringify(s.equipment || []),
            typeof s.videoReferences === 'string' ? s.videoReferences : JSON.stringify(s.videoReferences || []),
            s.storageInstructions,
            s.shelfLife,
            s.requiresRefrigeration,
            s.servingSuggestions,
            s.variations,
            s.personalNotes,
        ]);
        const [created] = await pool.query(`${SELECT_WITH_CAT} WHERE r.id = ?`, [result.insertId]);
        res.status(201).json(formatRecipe(created[0]));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to duplicate recipe', error: String(err) });
    }
});
// DELETE /api/v1/recipes/:id
router.delete('/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM recipes WHERE id = ?', [req.params.id]);
        res.json({ message: 'Recipe deleted' });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to delete recipe', error: String(err) });
    }
});
export default router;
