import { Router } from 'express';
import { listAvailableCakes } from '../db/cakesRepo.js';

export const cakesRouter = Router();

cakesRouter.get('/', async (_req, res) => {
  try {
    const cakes = await listAvailableCakes();
    res.status(200).json({ cakes });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load cakes.';
    res.status(500).json({ error: message });
  }
});
