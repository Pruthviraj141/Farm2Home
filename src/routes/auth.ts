import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcrypt'
import { db } from '../firebaseAdmin'
import { generateToken } from '../middleware/jwtAuth'

const router = Router()

// Register (simple username/password + phone + address). role: 'farmer' | 'consumer'
router.post('/register',
  body('username').isString().notEmpty(),
  body('password').isLength({ min: 6 }),
  body('phone').isString().notEmpty(),
  body('role').isIn(['farmer', 'consumer']),
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })

      const { username, password, phone, role, name, city, address } = req.body
      // check existing
      const userSnap = await db.collection('users').where('username', '==', username).get()
      if (!userSnap.empty) return res.status(400).json({ error: 'Username already taken' })

      const hashed = await bcrypt.hash(password, 10)
      const userRef = db.collection('users').doc()
      const uid = userRef.id
      const userDoc = {
        uid,
        username,
        name: name || username,
        phone,
        role,
        city: city || '',
        address: address || '',
        passwordHash: hashed,
        createdAt: new Date().toISOString()
      }

      await userRef.set(userDoc)
      if (role === 'farmer') await db.collection('farmers').doc(uid).set(userDoc)
      else await db.collection('consumers').doc(uid).set(userDoc)

      const token = generateToken({ uid })
      return res.json({ token, uid })
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Server error' })
    }
  })

// Login with username/password
router.post('/login',
  body('username').isString().notEmpty(),
  body('password').isString().notEmpty(),
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })

      const { username, password } = req.body
      const userSnap = await db.collection('users').where('username', '==', username).limit(1).get()
      if (userSnap.empty) return res.status(400).json({ error: 'Invalid credentials' })
      const user = userSnap.docs[0].data() as any
      const match = await bcrypt.compare(password, user.passwordHash || '')
      if (!match) return res.status(400).json({ error: 'Invalid credentials' })

      const token = generateToken({ uid: user.uid })
      return res.json({ token, uid: user.uid, role: user.role })
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Server error' })
    }
  })

// Create or update profile fields (authenticated) - optional
router.post('/profile', async (req, res) => {
  try {
    const { uid, name, phone, role, city, address } = req.body
    if (!uid || !role) return res.status(400).json({ error: 'uid and role required' })

    const userDoc = {
      uid,
      name: name || '',
      phone: phone || '',
      role,
      city: city || '',
      address: address || '',
      updatedAt: new Date().toISOString()
    }

    await db.collection('users').doc(uid).set(userDoc, { merge: true })

    if (role === 'farmer') {
      await db.collection('farmers').doc(uid).set({ uid, ...userDoc }, { merge: true })
    } else {
      await db.collection('consumers').doc(uid).set({ uid, ...userDoc }, { merge: true })
    }

    return res.json({ ok: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

export default router
