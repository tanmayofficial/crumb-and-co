import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.js';
import { cakes, orderItems, orders } from './schema.js';
import { AppError, formatIndianPhone } from '../lib/phone.js';

const ALLOWED_FULFILLMENT = new Set(['PICKUP', 'DELIVERY']);

function serializeOrder(orderRow, itemRows) {
  return {
    id: orderRow.id,
    orderCode: orderRow.orderCode,
    customerName: orderRow.customerName,
    customerPhone: orderRow.customerPhone,
    customerPhoneFormatted: formatIndianPhone(orderRow.customerPhone),
    fulfillmentType: orderRow.fulfillmentType,
    note: orderRow.note,
    totalAmount: orderRow.totalAmount,
    status: orderRow.status,
    createdAt: orderRow.createdAt,
    updatedAt: orderRow.updatedAt,
    items: itemRows.map((item) => ({
      id: item.id,
      cakeId: item.cakeId,
      cakeName: item.cakeName,
      weightLabel: item.weightLabel,
      styleLabel: item.styleLabel,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
  };
}

async function getOrderItemsMap(orderIds) {
  const map = new Map();
  if (!orderIds.length) {
    return map;
  }

  const rows = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds))
    .orderBy(asc(orderItems.id));

  for (const row of rows) {
    const existing = map.get(row.orderId) ?? [];
    existing.push(row);
    map.set(row.orderId, existing);
  }

  return map;
}

export async function createOrderWithItems({
  customerName,
  customerPhone,
  fulfillmentType,
  note,
  items,
}) {
  if (!ALLOWED_FULFILLMENT.has(fulfillmentType)) {
    throw new AppError('Fulfillment type must be PICKUP or DELIVERY.', 400);
  }

  // Deduplicate cake IDs and load authoritative pricing from PostgreSQL
  const cakeIds = Array.from(new Set(items.map((item) => item.cakeId)));

  let dbCakes;
  try {
    dbCakes = await db.select().from(cakes).where(inArray(cakes.id, cakeIds));
  } catch (error) {
    console.error('Failed to query cakes during order creation:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }

  const cakeMap = new Map(dbCakes.map((c) => [c.id, c]));

  const resolvedLineItems = [];
  let computedTotalAmount = 0;

  for (const requested of items) {
    const cake = cakeMap.get(requested.cakeId);
    if (!cake || !cake.isAvailable) {
      throw new AppError('One or more selected cakes are currently unavailable.', 400);
    }

    const weightOptions = Array.isArray(cake.weightOptions) ? cake.weightOptions : [];
    const styleOptions = Array.isArray(cake.styleOptions) ? cake.styleOptions : [];

    const matchedWeight = requested.weightLabel
      ? weightOptions.find((w) => w.label === requested.weightLabel)
      : weightOptions[0];

    if (!matchedWeight) {
      throw new AppError(`Invalid weight option selected for ${cake.name}.`, 400);
    }

    const matchedStyle = requested.styleLabel
      ? styleOptions.find((s) => s.label === requested.styleLabel)
      : styleOptions[0];

    if (!matchedStyle) {
      throw new AppError(`Invalid variation selected for ${cake.name}.`, 400);
    }

    const unitPrice = Number(matchedWeight.priceInr) + Number(matchedStyle.priceDeltaInr ?? 0);
    const lineTotal = unitPrice * requested.quantity;
    computedTotalAmount += lineTotal;

    resolvedLineItems.push({
      cakeId: cake.id,
      cakeName: cake.name,
      weightLabel: matchedWeight.label,
      styleLabel: matchedStyle.label,
      unitPrice,
      quantity: requested.quantity,
      lineTotal,
    });
  }

  if (computedTotalAmount <= 0) {
    throw new AppError('Order total must be greater than zero.', 400);
  }

  try {
    return await db.transaction(async (tx) => {
      const tempCode = `TMP-${crypto.randomUUID()}`;

      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderCode: tempCode,
          customerName,
          customerPhone,
          fulfillmentType,
          note,
          totalAmount: computedTotalAmount,
          status: 'PENDING_PAYMENT',
        })
        .returning();

      const orderCode = `CAKE-${1000 + insertedOrder.id}`;

      const [finalOrder] = await tx
        .update(orders)
        .set({ orderCode, updatedAt: new Date() })
        .where(eq(orders.id, insertedOrder.id))
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          resolvedLineItems.map((line) => ({
            orderId: finalOrder.id,
            cakeId: line.cakeId,
            cakeName: line.cakeName,
            weightLabel: line.weightLabel,
            styleLabel: line.styleLabel,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
            lineTotal: line.lineTotal,
          }))
        )
        .returning();

      return serializeOrder(finalOrder, insertedItems);
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Failed to create order in database:', error);
    throw new Error('Could not save your order right now. Please try again.', { cause: error });
  }
}

export async function confirmOrderPayment(orderCode, customerPhone) {
  try {
    const [existing] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.orderCode, orderCode), eq(orders.customerPhone, customerPhone)))
      .limit(1);

    if (!existing) {
      throw new AppError(`Order ${orderCode} was not found for this mobile number.`, 404);
    }

    let orderRow = existing;
    let alreadyConfirmed = false;

    if (existing.status === 'PENDING_PAYMENT') {
      const [updated] = await db
        .update(orders)
        .set({ status: 'PROCESSING', updatedAt: new Date() })
        .where(and(eq(orders.id, existing.id), eq(orders.status, 'PENDING_PAYMENT')))
        .returning();

      if (updated) {
        orderRow = updated;
      } else {
        const [refetched] = await db
          .select()
          .from(orders)
          .where(eq(orders.id, existing.id))
          .limit(1);
        orderRow = refetched ?? existing;
        alreadyConfirmed = true;
      }
    } else {
      alreadyConfirmed = true;
    }

    const itemsMap = await getOrderItemsMap([orderRow.id]);
    return {
      order: serializeOrder(orderRow, itemsMap.get(orderRow.id) ?? []),
      alreadyConfirmed,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Failed to confirm payment for order:', error);
    throw new Error('Could not confirm payment right now. Please try again.', { cause: error });
  }
}

export async function findOrdersByPhone(normalizedPhone) {
  try {
    const matchedOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.customerPhone, normalizedPhone))
      .orderBy(desc(orders.createdAt))
      .limit(30);

    if (!matchedOrders.length) {
      return [];
    }

    const orderIds = matchedOrders.map((o) => o.id);
    const itemsMap = await getOrderItemsMap(orderIds);

    return matchedOrders.map((orderRow) =>
      serializeOrder(orderRow, itemsMap.get(orderRow.id) ?? [])
    );
  } catch (error) {
    console.error('Failed to look up orders by phone:', error);
    throw new Error('Could not fetch your orders right now. Please try again.', { cause: error });
  }
}
