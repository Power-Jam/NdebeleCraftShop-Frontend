# Ndebele Craft Shop

A React, TypeScript and Vite storefront for South African handmade products.

## Requirements

- Node.js 20.19+ or 22.12+
- The FastAPI backend reachable from your machine

## Getting started

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the backend API base URL for your environment.
3. Run `npm run dev`.

The fallback API URL is `http://192.168.98.230:8000/api`. Configure a different URL in `.env.local` when needed.

## Scripts

- `npm run dev` starts the development server.
- `npm run build` type-checks and builds the production app.
- `npm run lint` runs ESLint.
- `npm run preview` serves the production build locally.

## Source layout

- `src/components` contains reusable interface components.
- `src/pages` contains page-level views.
- `src/services` contains backend API calls.
- `src/types` contains shared TypeScript types.
- `src/config.ts` provides environment-specific configuration.
