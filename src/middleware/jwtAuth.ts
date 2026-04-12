import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { db } from '../firebaseAdmin'

const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_secret'

export interface JwtRequest extends Request {
  user?: any
  uid?: string
}

export const generateToken = (payload: any) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export const verifyToken = async (req: JwtRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' })
    const token = authHeader.split('Bearer ')[1]
    const decoded: any = jwt.verify(token, JWT_SECRET)
    req.uid = decoded.uid
    // attach user profile from Firestore
    const userDoc = await db.collection('users').doc(decoded.uid).get()
    req.user = userDoc.exists ? userDoc.data() : { uid: decoded.uid }
    next()
  } catch (err) {
    console.error('JWT verify error', err)
    return res.status(401).json({ error: 'Invalid token' })
  }
}

export default verifyToken
