import { Router } from 'express'
import { db } from '../firebaseAdmin'
import { verifyToken } from '../middleware/jwtAuth'
import { requireRole } from '../middleware/roleMiddleware'

const router = Router()

// Get products (optionally filter by farmerId or city)
router.get('/', async (req, res) => {
  try {
    const { farmerId, city } = req.query as any
    let q = db.collection('products').where('isAvailable', '==', true)
    if (farmerId) q = q.where('farmerId', '==', farmerId)
    const snapshot = await q.get()
    const products = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    // If city provided, sort so local farmers first (handled at consumer side ideally)
    return res.json(products)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Farmer creates product
router.post('/', verifyToken, requireRole('farmer'), async (req: any, res) => {
  try {
    const uid = req.uid
    const payload = req.body
    // ensure product belongs to farmer
    payload.farmerId = uid
    payload.createdAt = new Date().toISOString()
    const ref = await db.collection('products').add(payload)
    return res.json({ id: ref.id })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Farmer updates product
router.put('/:id', verifyToken, requireRole('farmer'), async (req: any, res) => {
  try {
    const uid = req.uid
    const id = req.params.id
    const docRef = db.collection('products').doc(id)
    const doc = await docRef.get()
    if (!doc.exists) return res.status(404).json({ error: 'Not found' })
    if (doc.data()?.farmerId !== uid) return res.status(403).json({ error: 'Forbidden' })
    await docRef.update(req.body)
    return res.json({ ok: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Farmer deletes product
router.delete('/:id', verifyToken, requireRole('farmer'), async (req: any, res) => {
  try {
    const uid = req.uid
    const id = req.params.id
    const docRef = db.collection('products').doc(id)
    const doc = await docRef.get()
    if (!doc.exists) return res.status(404).json({ error: 'Not found' })
    if (doc.data()?.farmerId !== uid) return res.status(403).json({ error: 'Forbidden' })
    await docRef.delete()
    return res.json({ ok: true })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

export default router
