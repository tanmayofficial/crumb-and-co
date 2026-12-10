import { asc, eq, inArray } from 'drizzle-orm';
import { db } from '../../src/db/index.js';
import { cakes } from '../../src/db/schema.js';

function mapCakeRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    flavor: row.flavor,
    category: row.category,
    weight: row.weight,
    price: row.price,
    description: row.description,
    imageUrl: row.imageUrl,
    rating: row.rating,
    reviewCount: row.reviewCount,
    featuredNote: row.featuredNote,
    occasions: Array.isArray(row.occasions) ? row.occasions : [],
    weights: Array.isArray(row.weightOptions) ? row.weightOptions : [],
    styles: Array.isArray(row.styleOptions) ? row.styleOptions : [],
    isEggless: row.isEggless,
    isAvailable: row.isAvailable,
    createdAt: row.createdAt,
  };
}

export async function listAvailableCakes() {
  try {
    const rows = await db
      .select()
      .from(cakes)
      .where(eq(cakes.isAvailable, true))
      .orderBy(asc(cakes.id));

    return rows.map(mapCakeRow);
  } catch (error) {
    console.error('Failed to list available cakes:', error);
    throw new Error('Unable to load the cake menu right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function getCakesByIds(ids) {
  if (!ids.length) {
    return [];
  }

  try {
    const rows = await db.select().from(cakes).where(inArray(cakes.id, ids));
    return rows.map(mapCakeRow);
  } catch (error) {
    console.error('Failed to look up cakes by ID:', error);
    throw new Error('Unable to verify cake pricing right now. Please try again later.', {
      cause: error,
    });
  }
}
