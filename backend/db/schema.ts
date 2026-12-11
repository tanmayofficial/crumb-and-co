import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const cakes = pgTable('cakes', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  flavor: text('flavor').notNull(),
  category: text('category').notNull(),
  weight: text('weight').notNull(),
  price: integer('price').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  rating: text('rating').default('4.9').notNull(),
  reviewCount: integer('review_count').default(0).notNull(),
  featuredNote: text('featured_note'),
  occasions: jsonb('occasions').notNull(),
  weightOptions: jsonb('weight_options').notNull(),
  styleOptions: jsonb('style_options').notNull(),
  isEggless: boolean('is_eggless').default(true).notNull(),
  isAvailable: boolean('is_available').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    orderCode: text('order_code').notNull().unique(),
    customerName: text('customer_name').notNull(),
    customerPhone: text('customer_phone').notNull(),
    fulfillmentType: text('fulfillment_type').notNull(),
    note: text('note').default('').notNull(),
    totalAmount: integer('total_amount').notNull(),
    status: text('status').default('PENDING_PAYMENT').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_orders_customer_phone').on(table.customerPhone),
    index('idx_orders_created_at').on(table.createdAt),
  ]
);

export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    cakeId: integer('cake_id')
      .references(() => cakes.id)
      .notNull(),
    cakeName: text('cake_name').notNull(),
    weightLabel: text('weight_label').notNull(),
    styleLabel: text('style_label').notNull(),
    unitPrice: integer('unit_price').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotal: integer('line_total').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_order_items_order_id').on(table.orderId)]
);

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  cake: one(cakes, {
    fields: [orderItems.cakeId],
    references: [cakes.id],
  }),
}));
