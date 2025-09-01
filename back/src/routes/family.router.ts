import { Request, Response, Router } from 'express';
import { findItems, getUniqueAncestors } from '../services/family.service';

export const familyRouter = Router();

familyRouter.get('/search', (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;
  const offset = parseInt(req.query.offset as string, 10) || 0;
  const limit = parseInt(req.query.limit as string, 10) || 20;

  const result = findItems(search, offset, limit);
  res.json(result);
});

familyRouter.get('/:id/ancestors', (req: Request, res: Response) => {
  const { id } = req.params;

  let ancestors;
  try {
    ancestors = getUniqueAncestors(id);
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }

  if (ancestors === null) {
    return res.status(404).json({ message: 'Item not found' });
  }

  res.json(ancestors);
});
