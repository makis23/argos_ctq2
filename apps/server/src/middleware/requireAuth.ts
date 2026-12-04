// apps/server/src/middleware/requireAuth.ts
import { Request, Response, NextFunction } from 'express';
import { tagAuthPolicy } from './routePolicy';

/**
 * Rejects requests without a signed-in user. For routes shared by every
 * module, where no single module permission applies. Same 401 body as
 * checkModulePermission so the client's session-expired prompt handles it.
 */
export const requireAuth = tagAuthPolicy((req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({
      success: false,
      error: 'Session expired, please sign in again',
    });
  }
  return next();
}, 'login');
