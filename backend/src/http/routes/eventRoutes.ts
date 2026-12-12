import { Router } from 'express';
import type { EventService } from '../../services/eventService';
import { parse } from '../../validation';
import { requireAdmin } from '../authenticate';
import { idParam } from '../params';
import { eventChanges, eventDetails, eventSearch, seatAddition } from './eventSchemas';

export function eventRoutes(events: EventService): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.get('/search', (req, res) => {
    res.json(events.search(parse(eventSearch, req.query)));
  });
  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(parse(eventDetails, req.body)));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const id = idParam(req.params.id, 'Event');
    res.json(events.update(id, parse(eventChanges, req.body)));
  });
  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(idParam(req.params.id, 'Event'));
    res.status(204).end();
  });
  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const id = idParam(req.params.id, 'Event');
    res.json(events.addSeats(id, parse(seatAddition, req.body).seats));
  });

  return router;
}
