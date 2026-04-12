import { Request, Response, NextFunction } from 'express'
import { auth, db } from '../firebaseAdmin'

export interface AuthedRequest extends Request {
  uid?: string
  user?: any
}

export const verifyFirebaseToken = async (req: AuthedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' })
    const idToken = authHeader.split('Bearer ')[1]
    const decoded = await auth.verifyIdToken(idToken)
    req.uid = decoded.uid

    // attach user record from Firestore (users collection) to request
    const userDoc = await db.collection('users').doc(decoded.uid).get()
    req.user = userDoc.exists ? userDoc.data() : { uid: decoded.uid }
    next()
  } catch (err) {
    console.error('Auth error', err)
    return res.status(401).json({ error: 'Invalid token' })
  }
}
