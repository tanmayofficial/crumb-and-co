import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { resolvePoolConfig } from '../../src/db/index.js';
import { SEED_CAKES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSERT_CAKE_SQL = `
  INSERT INTO public.cakes (
    slug, name, flavor, category, weight, price, description, image_url,
    rating, review_count, featured_note, occasions, weight_options, style_options,
    is_eggless, is_available
  ) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8,
    $9, $10, $11, $12::jsonb, $13::jsonb, $14::jsonb,
    TRUE, TRUE
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    flavor = EXCLUDED.flavor,
    category = EXCLUDED.category,
    weight = EXCLUDED.weight,
    price = EXCLUDED.price,
    description = EXCLUDED.description,
    image_url = EXCLUDED.image_url,
    rating = EXCLUDED.rating,
    review_count = EXCLUDED.review_count,
    featured_note = EXCLUDED.featured_note,
    occasions = EXCLUDED.occasions,
    weight_options = EXCLUDED.weight_options,
    style_options = EXCLUDED.style_options,
    is_eggless = EXCLUDED.is_eggless,
    is_available = EXCLUDED.is_available;
`;

async function runSetup() {
  const { mode, config } = resolvePoolConfig({ preferAdmin: true });
  if (mode === 'unconfigured') {
    console.error(
      'Database is not configured. Set DATABASE_URL (e.g. Supabase Shared Pooler URI) or SQL_HOST/SQL_USER/SQL_PASSWORD/SQL_DB_NAME first.'
    );
    process.exit(1);
  }

  console.log(`Connecting to PostgreSQL via ${mode}...`);
  const pool = new Pool(config);

  try {
    const { rows: tableCheck } = await pool.query(`
      SELECT
        to_regclass('public.cakes') IS NOT NULL AS has_cakes,
        to_regclass('public.orders') IS NOT NULL AS has_orders,
        to_regclass('public.order_items') IS NOT NULL AS has_order_items;
    `);
    const existing = tableCheck[0] ?? {};

    if (!existing.has_cakes || !existing.has_orders || !existing.has_order_items) {
      const schemaPath = path.resolve(__dirname, 'supabase_schema.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schemaSql);
      console.log('Schema created (cakes, orders, order_items).');
    } else {
      console.log('Schema already present (cakes, orders, order_items).');
    }

    // Upsert all 10 eggless cakes using parameterized queries (PgBouncer port 6543 safe)
    for (const cake of SEED_CAKES) {
      await pool.query(UPSERT_CAKE_SQL, [
        cake.slug,
        cake.name,
        cake.flavor,
        cake.category,
        cake.weight,
        cake.price,
        cake.description,
        cake.imageUrl,
        cake.rating,
        cake.reviewCount,
        cake.featuredNote,
        JSON.stringify(cake.occasions),
        JSON.stringify(cake.weightOptions),
        JSON.stringify(cake.styleOptions),
      ]);
    }

    const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM public.cakes;');
    console.log(`Cake catalog ready (${rows[0]?.total ?? 0} cakes available).`);
  } finally {
    await pool.end();
  }
}

runSetup().catch((error) => {
  console.error('Database setup failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
