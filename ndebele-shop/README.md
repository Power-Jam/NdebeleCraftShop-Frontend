# Ndebele Craft Shop

A React, TypeScript, and Vite frontend for a South African handmade-products shop. The application is organized into three areas: the customer-facing webshop, the administrator inventory dashboard, and a forecasting dashboard that currently serves as a static prototype.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A reachable FastAPI backend for webshop and inventory data

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set the API URL for your environment:

   ```env
   VITE_API_BASE_URL=http://localhost:8000/api
   ```

   The current fallback is `http://192.168.98.230:8000/api`. Set `VITE_API_BASE_URL` if your backend uses a different address.

3. Start the development server:

   ```bash
   npm run dev
   ```

Vite prints the local development URL in the terminal.

## Application areas

### 1. Webshop

The webshop is the public storefront for browsing handmade products. It loads products and categories from the backend, supports category filtering and search, and provides product detail pages, a shopping cart, checkout, and ceremonial-item commission requests. Product images are loaded through the API, with product image URLs as a fallback where available.

The frontend sends requests to these backend routes:

- `GET /products` and `GET /products/categories` to display the catalogue
- `GET /products/{id}` and `GET /products/{id}/image` for product details and images
- `POST /orders/` to submit a checkout order
- `POST /ceremonial-orders/` to submit a ceremonial commission request

### 2. Inventory

The administrator area is available at `/inventory/login`; after signing in, the dashboard is at `/inventory`. It displays product stock, reorder thresholds, and order information. Inventory and order data are refreshed periodically while the dashboard is open. The dashboard also supports changing an order's status where the backend permits it.

The frontend uses these backend routes:

- `POST /login` for administrator sign-in
- `GET /admin/products/` and `GET /orders/` to load inventory and orders
- `PATCH /orders/{id}/status` to update an order status

An administrator account and a backend that implements these routes are required. The dashboard does not provide product editing or stock adjustment controls at this stage.

### 3. Forecasting AI model (prototype)

The forecasting presentation is available at `/dashboard`. It contains charts and example scenarios for revenue, product sales, workload planning, discounts, and product packages.

This area is currently a tutorial-style, static prototype. Its chart values are hard-coded in `src/pages/AIDashboardPage.tsx` and were prepared as example analysis data. The dashboard does not currently run or call a forecasting model, fetch live sales data, or update inventory or other backend records. Treat its charts and recommendations as illustrative rather than live operational forecasts.

A later development stage is intended to connect a real forecasting model to current shop and inventory data. That integration should provide updated forecasts and, when designed and authorized, support data updates through the backend. Until that work is implemented, this dashboard is read-only and does not change application data.

## Available scripts

- `npm run dev` starts the Vite development server.
- `npm run build` type-checks the project and creates a production build.
- `npm run preview` serves the production build locally.
- `npm run lint` runs ESLint.

## Project structure

- `src/App.tsx` selects the public shop, inventory, and dashboard routes.
- `src/components/` contains shared navigation and footer components.
- `src/pages/` contains product detail and forecasting dashboard pages.
- `src/services/api.ts` contains webshop API requests.
- `src/InventoryDashboard.tsx` and `src/InventoryLoginPage.tsx` implement the inventory area.
- `src/types/` contains shared TypeScript data types.
- `src/config.ts` reads the API base URL from the environment.
- `public/` contains static images and icons.
