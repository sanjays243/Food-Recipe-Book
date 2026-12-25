# My Food Recipe Book

A full-stack personal digital cookbook built with **React + Vite + TypeScript + Tailwind CSS** on the frontend and **Node.js + Express + TypeScript + MongoDB (Mongoose)** on the backend.

## Project Structure

- `server/` — Express REST API, Mongoose models (`Category`, `Recipe`, `Ingredient`, `Collection`, `ShoppingListItem`), and database seed script (`src/seed.ts`).
- `client/` — React + Vite + Tailwind CSS cafe-inspired responsive UI with all 11 pages.

## Setup & Running Locally

### 1. Backend (`server/`)
1. Copy `server/.env.example` to `server/.env` and set your `MONGODB_URI` (local MongoDB or MongoDB Atlas).
2. Install dependencies:
   ```bash
   cd server
   npm install
   ```
3. Seed the 20 initial food categories, core ingredients, and sample recipes:
   ```bash
   npm run seed
   ```
4. Start the API server:
   ```bash
   npm run dev
   ```
   The API runs on `http://localhost:5000`.

### 2. Frontend (`client/`)
1. Install dependencies:
   ```bash
   cd client
   npm install
   ```
2. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000`.
