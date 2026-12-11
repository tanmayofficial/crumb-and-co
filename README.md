# Crumb & Co.

Crumb & Co. is a React storefront backed by an Express API and PostgreSQL.

## Project Structure

- `frontend/` contains the React application, static assets, and Vite configuration.
- `backend/` contains the Express API, database schema, repositories, and setup scripts.
- Root configuration and `package.json` provide shared tooling and project commands.

## Run Locally

Install dependencies with `npm install`, configure the database using `.env.example`, then start the combined storefront and API with `npm run dev`.

The frontend and API can also be started separately with `npm run dev:client` and `npm run dev:server`.
