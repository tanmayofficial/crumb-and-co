import { Router } from 'express';
import { listAvailableCakes } from '../db/cakesRepo.js';

export const cakesRouter = Router();

cakesRouter.get('/', async (_req, res) => {
  try {
    const cakes = await listAvailableCakes();
    res.status(200).json({ cakes });
  } catch (error) {
    console.error('[Cakes Route Error]', error);
    res.status(500).json({ error: 'Unable to load the cake menu right now. Please try again later.' });
  }
});
