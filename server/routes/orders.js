import { Router } from 'express';
import {
  confirmOrderPayment,
  createOrderWithItems,
  findOrdersByPhone,
} from '../db/ordersRepo.js';
import { AppError, normalizeIndianPhone } from '../lib/phone.js';

export const ordersRouter = Router();

const ORDER_CODE_PATTERN = /^[A-Z]+-\d{4,10}$/;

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
  const message =
    error instanceof Error ? error.message : 'An unexpected server error occurred.';
  res.status(500).json({ error: message });
}

// GET /api/orders?phone=...
ordersRouter.get('/', async (req, res) => {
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
ordersRouter.post('/', async (req, res) => {
  try {
    const body = req.body ?? {};

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim() : '';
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

    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '';

    if (!Array.isArray(body.items) || body.items.length === 0) {
      throw new AppError('Please add at least one cake to your order.', 400);
    }
    if (body.items.length > 25) {
      throw new AppError('An order can contain at most 25 line items.', 400);
    }

    const validatedItems = body.items.map((item) => {
      const cakeId = Number.parseInt(String(item?.cakeId ?? ''), 10);
      const quantity = Number.parseInt(String(item?.quantity ?? ''), 10);

      if (!Number.isInteger(cakeId) || cakeId <= 0) {
        throw new AppError('Each order item must reference a valid cake.', 400);
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new AppError('Quantity for each cake must be between 1 and 20.', 400);
      }

      const weightLabel =
        typeof item?.weightLabel === 'string' ? item.weightLabel.trim() : '';
      const styleLabel =
        typeof item?.styleLabel === 'string' ? item.styleLabel.trim() : '';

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
ordersRouter.post('/:orderCode/confirm-payment', async (req, res) => {
  try {
    const orderCode = validateOrderCode(req.params.orderCode);
    const result = await confirmOrderPayment(orderCode);
    res.status(200).json(result);
  } catch (error) {
    handleRouteError(res, error);
  }
});
