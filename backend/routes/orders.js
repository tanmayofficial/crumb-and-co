import { Router } from 'express';
import {
  confirmOrderPayment,
  createOrderWithItems,
  findOrdersByPhone,
} from '../db/ordersRepo.js';
import { AppError, normalizeIndianPhone } from '../lib/phone.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

export const ordersRouter = Router();

const ORDER_CODE_PATTERN = /^[A-Z]+-\d{4,10}$/;
const MAX_TOTAL_ORDER_QUANTITY = 25;

const lookupRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
  keyPrefix: 'orders-lookup',
  message: 'Too many order lookup requests. Please wait a minute and try again.',
});

const createOrderRateLimiter = createRateLimiter({
  windowMs: 10 * 60_000,
  maxRequests: 15,
  keyPrefix: 'orders-create',
  message: 'Too many orders submitted from this device. Please wait a few minutes and try again.',
});

const confirmPaymentRateLimiter = createRateLimiter({
  windowMs: 10 * 60_000,
  maxRequests: 25,
  keyPrefix: 'orders-confirm',
  message: 'Too many payment confirmation attempts. Please wait a few minutes and try again.',
});

function sanitizeText(value, maxLength) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function parseStrictPositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function validateOrderCode(rawCode) {
  if (typeof rawCode !== 'string') {
    throw new AppError('Order code is required.', 400);
  }
  const normalized = rawCode.trim().toUpperCase();
  if (!ORDER_CODE_PATTERN.test(normalized)) {
    throw new AppError('Invalid order code format (expected e.g. CAKE-1001).', 400);
  }
  return normalized;
}

function handleRouteError(res, error) {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ error: error.message });
    return;
  }
  console.error('[Orders Route Error]', error);
  res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
}

// GET /api/orders?phone=...
ordersRouter.get('/', lookupRateLimiter, async (req, res) => {
  try {
    const rawPhone = typeof req.query.phone === 'string' ? req.query.phone : '';
    const normalizedPhone = normalizeIndianPhone(rawPhone);

    if (!normalizedPhone) {
      throw new AppError(
        'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
        400
      );
    }

    const orders = await findOrdersByPhone(normalizedPhone);
    res.status(200).json({ phone: normalizedPhone, orders });
  } catch (error) {
    handleRouteError(res, error);
  }
});

// POST /api/orders
ordersRouter.post('/', createOrderRateLimiter, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    const customerName = sanitizeText(body.customerName, 80);
    if (customerName.length < 2 || customerName.length > 80) {
      throw new AppError('Please enter your full name (2–80 characters).', 400);
    }

    const normalizedPhone = normalizeIndianPhone(body.customerPhone);
    if (!normalizedPhone) {
      throw new AppError(
        'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
        400
      );
    }

    const fulfillmentType =
      typeof body.fulfillmentType === 'string'
        ? body.fulfillmentType.trim().toUpperCase()
        : 'PICKUP';
    if (fulfillmentType !== 'PICKUP' && fulfillmentType !== 'DELIVERY') {
      throw new AppError('Fulfillment type must be PICKUP or DELIVERY.', 400);
    }

    const note = sanitizeText(body.note, 300);
    if (fulfillmentType === 'DELIVERY' && note.length < 10) {
      throw new AppError(
        'Please enter your full delivery address (at least 10 characters) for local delivery.',
        400
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      throw new AppError('Please add at least one cake to your order.', 400);
    }
    if (body.items.length > 25) {
      throw new AppError('An order can contain at most 25 line items.', 400);
    }

    let totalQuantity = 0;
    const validatedItems = body.items.map((item) => {
      const cakeId = parseStrictPositiveInt(item?.cakeId);
      const quantity = parseStrictPositiveInt(item?.quantity);

      if (!cakeId) {
        throw new AppError('Each order item must reference a valid cake.', 400);
      }
      if (!quantity || quantity < 1 || quantity > 20) {
        throw new AppError('Quantity for each cake must be between 1 and 20.', 400);
      }

      totalQuantity += quantity;
      if (totalQuantity > MAX_TOTAL_ORDER_QUANTITY) {
        throw new AppError(
          `Guest orders can include up to ${MAX_TOTAL_ORDER_QUANTITY} cakes total. Contact our kitchen for bulk or corporate orders.`,
          400
        );
      }

      const weightLabel = sanitizeText(item?.weightLabel, 40);
      const styleLabel = sanitizeText(item?.styleLabel, 60);

      return { cakeId, quantity, weightLabel, styleLabel };
    });

    const order = await createOrderWithItems({
      customerName,
      customerPhone: normalizedPhone,
      fulfillmentType,
      note,
      items: validatedItems,
    });

    res.status(201).json({ order });
  } catch (error) {
    handleRouteError(res, error);
  }
});

// POST /api/orders/:orderCode/confirm-payment
ordersRouter.post('/:orderCode/confirm-payment', confirmPaymentRateLimiter, async (req, res) => {
  try {
    const orderCode = validateOrderCode(req.params.orderCode);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const normalizedPhone = normalizeIndianPhone(body.customerPhone);

    if (!normalizedPhone) {
      throw new AppError(
        'Please provide the 10-digit mobile number associated with this order to confirm payment.',
        400
      );
    }

    const result = await confirmOrderPayment(orderCode, normalizedPhone);
    res.status(200).json(result);
  } catch (error) {
    handleRouteError(res, error);
  }
});
