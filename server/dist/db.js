import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();
export const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'my_food_recipe_book',
    waitForConnections: true,
    connectionLimit: 10,
});
export async function initDb() {
    const conn = await pool.getConnection();
    try {
        await conn.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL UNIQUE,
        slug VARCHAR(150) NOT NULL UNIQUE,
        description TEXT,
        imageUrl TEXT,
        parentCategoryId INT NULL,
        isDefault BOOLEAN DEFAULT FALSE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
        await conn.query(`
      CREATE TABLE IF NOT EXISTS ingredients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL UNIQUE,
        defaultUnit VARCHAR(50) DEFAULT 'grams',
        category VARCHAR(100) DEFAULT 'General',
        imageUrl TEXT,
        inStockQty DOUBLE DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
        await conn.query(`
      CREATE TABLE IF NOT EXISTS recipes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        imageUrl TEXT,
        categoryId INT NOT NULL,
        prepTimeMinutes INT DEFAULT 0,
        cookTimeMinutes INT DEFAULT 0,
        totalTimeMinutes INT DEFAULT 0,
        difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Easy',
        servings INT DEFAULT 2,
        cuisine VARCHAR(100) DEFAULT 'Homemade',
        tags JSON,
        ingredientGroups JSON,
        steps JSON,
        equipment JSON,
        videoReferences JSON,
        storageInstructions TEXT,
        shelfLife VARCHAR(150) DEFAULT '',
        requiresRefrigeration BOOLEAN DEFAULT FALSE,
        servingSuggestions TEXT,
        variations TEXT,
        personalNotes TEXT,
        isFavourite BOOLEAN DEFAULT FALSE,
        isBookmarked BOOLEAN DEFAULT FALSE,
        viewCount INT DEFAULT 0,
        lastViewedAt DATETIME NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE RESTRICT
      )
    `);
        await conn.query(`
      CREATE TABLE IF NOT EXISTS collections (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL UNIQUE,
        description TEXT,
        recipeIds JSON,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
        await conn.query(`
      CREATE TABLE IF NOT EXISTS shopping_list_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        quantity DOUBLE NULL,
        unit VARCHAR(50) DEFAULT '',
        sourceRecipes JSON,
        isPurchased BOOLEAN DEFAULT FALSE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    }
    finally {
        conn.release();
    }
}
