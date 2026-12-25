import { Router } from 'express';
import { pool } from '../db.js';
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
export const shoppingRouter = Router();
async function listShopping() {
    const [rows] = await pool.query('SELECT * FROM shopping_list_items ORDER BY isPurchased ASC, createdAt DESC');
    return rows.map((r) => ({
        _id: String(r.id),
        name: r.name,
        quantity: r.quantity !== null ? Number(r.quantity) : undefined,
        unit: r.unit || '',
        sourceRecipes: parseJson(r.sourceRecipes, []),
        isPurchased: Boolean(r.isPurchased),
    }));
}
shoppingRouter.get('/', async (_req, res) => {
    try {
        res.json(await listShopping());
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load shopping list', error: String(err) });
    }
});
shoppingRouter.post('/', async (req, res) => {
    try {
        const { name, quantity, unit } = req.body;
        if (!name || !String(name).trim())
            return res.status(400).json({ message: 'Item name is required' });
        const [result] = await pool.query('INSERT INTO shopping_list_items (name, quantity, unit, sourceRecipes, isPurchased) VALUES (?, ?, ?, ?, FALSE)', [String(name).trim(), quantity ? Number(quantity) : null, unit || '', JSON.stringify([])]);
        const [rows] = await pool.query('SELECT * FROM shopping_list_items WHERE id = ?', [result.insertId]);
        const r = rows[0];
        res.status(201).json({ _id: String(r.id), name: r.name, quantity: r.quantity ?? undefined, unit: r.unit, sourceRecipes: [], isPurchased: false });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to add shopping item', error: String(err) });
    }
});
shoppingRouter.post('/from-recipes', async (req, res) => {
    try {
        const { recipeIds } = req.body;
        if (!Array.isArray(recipeIds) || recipeIds.length === 0) {
            return res.status(400).json({ message: 'recipeIds array is required' });
        }
        const placeholders = recipeIds.map(() => '?').join(',');
        const [recipes] = await pool.query(`SELECT id, title, ingredientGroups FROM recipes WHERE id IN (${placeholders})`, recipeIds.map(Number));
        for (const recipe of recipes) {
            const groups = parseJson(recipe.ingredientGroups, []);
            for (const group of groups) {
                for (const item of group.items || []) {
                    await pool.query('INSERT INTO shopping_list_items (name, quantity, unit, sourceRecipes, isPurchased) VALUES (?, ?, ?, ?, FALSE)', [
                        item.name,
                        typeof item.quantity === 'number' ? item.quantity : null,
                        item.unit || '',
                        JSON.stringify([{ _id: String(recipe.id), title: recipe.title }]),
                    ]);
                }
            }
        }
        res.status(201).json(await listShopping());
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to build shopping list', error: String(err) });
    }
});
shoppingRouter.patch('/:id', async (req, res) => {
    try {
        const { isPurchased } = req.body;
        await pool.query('UPDATE shopping_list_items SET isPurchased = ? WHERE id = ?', [Boolean(isPurchased), req.params.id]);
        const [rows] = await pool.query('SELECT * FROM shopping_list_items WHERE id = ?', [req.params.id]);
        if (rows.length === 0)
            return res.status(404).json({ message: 'Item not found' });
        const r = rows[0];
        res.json({ _id: String(r.id), name: r.name, quantity: r.quantity ?? undefined, unit: r.unit, sourceRecipes: parseJson(r.sourceRecipes, []), isPurchased: Boolean(r.isPurchased) });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to update item', error: String(err) });
    }
});
shoppingRouter.delete('/', async (req, res) => {
    try {
        if (req.query.completed === 'true') {
            await pool.query('DELETE FROM shopping_list_items WHERE isPurchased = TRUE');
        }
        else {
            await pool.query('DELETE FROM shopping_list_items');
        }
        res.json({ message: 'Cleared' });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to clear shopping list', error: String(err) });
    }
});
shoppingRouter.delete('/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM shopping_list_items WHERE id = ?', [req.params.id]);
        res.json({ message: 'Item removed' });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to remove item', error: String(err) });
    }
});
export const collectionsRouter = Router();
collectionsRouter.get('/', async (_req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM collections ORDER BY createdAt DESC');
        res.json(rows.map((r) => ({
            _id: String(r.id),
            name: r.name,
            description: r.description || '',
            recipes: [],
        })));
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to load collections', error: String(err) });
    }
});
collectionsRouter.post('/', async (req, res) => {
    try {
        const { name, description, recipes } = req.body;
        if (!name || !String(name).trim())
            return res.status(400).json({ message: 'Collection name is required' });
        const [result] = await pool.query('INSERT INTO collections (name, description, recipeIds) VALUES (?, ?, ?)', [String(name).trim(), description || '', JSON.stringify(recipes || [])]);
        res.status(201).json({ _id: String(result.insertId), name: String(name).trim(), description: description || '', recipes: [] });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to create collection', error: String(err) });
    }
});
collectionsRouter.delete('/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM collections WHERE id = ?', [req.params.id]);
        res.json({ message: 'Collection deleted' });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to delete collection', error: String(err) });
    }
});
