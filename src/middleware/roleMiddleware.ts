import { Response, NextFunction } from 'express'
import { AuthedRequest } from './authMiddleware'

export const requireRole = (role: 'farmer' | 'consumer') => {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    const user = req.user
    if (!user) return res.status(403).json({ error: 'Forbidden' })
    if (user.role !== role) return res.status(403).json({ error: 'Insufficient permissions' })
    next()
  }
}
