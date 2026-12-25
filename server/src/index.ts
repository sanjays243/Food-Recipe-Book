import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import categoriesRouter from './routes/categories.js';
import recipesRouter from './routes/recipes.js';
import ingredientsRouter from './routes/ingredients.js';
import { shoppingRouter, collectionsRouter } from './routes/shoppingAndCollections.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '10mb' }));

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', database: 'mysql' });
});

app.use('/api/v1/categories', categoriesRouter);
app.use('/api/v1/recipes', recipesRouter);
app.use('/api/v1/ingredients', ingredientsRouter);
app.use('/api/v1/shopping-list', shoppingRouter);
app.use('/api/v1/collections', collectionsRouter);

initDb()
  .then(() => {
    console.log('Connected to MySQL and ensured tables exist');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MySQL connection error:', err.message);
    process.exit(1);
  });
