import { Router } from 'express';
import type { EventService } from '../../services/eventService';
import { parse } from '../../validation';
import { requireAdmin } from '../authenticate';
import { eventDetails } from './eventSchemas';

export function eventRoutes(events: EventService): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(eventDetails, req.body)));
  });

  return router;
}
