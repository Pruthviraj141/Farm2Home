import { Router } from 'express'
import { db } from '../firebaseAdmin'
import { verifyToken } from '../middleware/jwtAuth'
import { requireRole } from '../middleware/roleMiddleware'
import { generateWhatsAppLink } from '../utils/whatsapp'

const router = Router()

// Consumer places order -> create order doc and return WhatsApp link
router.post('/', verifyToken, requireRole('consumer'), async (req: any, res) => {
  try {
    const uid = req.uid
    const { farmerId, items, consumerPhone, consumerAddress } = req.body
    if (!farmerId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Invalid order' })
    }

    let totalAmount = 0
    const itemsSummary = []
    for (const it of items) {
      const prod = (await db.collection('products').doc(it.productId).get()).data()
      if (!prod) return res.status(400).json({ error: 'Product not found' })
      if (!prod.isAvailable) return res.status(400).json({ error: 'Product unavailable' })
      const amount = (prod.price || 0) * it.quantity
      totalAmount += amount
      itemsSummary.push({ name: prod.name, quantity: it.quantity, amount })
    }

    const order = {
      consumerId: uid,
      farmerId,
      items,
      itemsSummary,
      totalAmount,
      consumerPhone,
      consumerAddress,
      status: 'pending',
      createdAt: new Date().toISOString()
    }

    const ref = await db.collection('orders').add(order)

    // Create WhatsApp link to start conversation with farmer
    // fetch farmer phone
    const farmerDoc = (await db.collection('farmers').doc(farmerId).get()).data() || {}
    const farmerPhone = farmerDoc.phone || ''

    const whatsappMessage = generateWhatsAppLink({
      farmerPhone,
      items: itemsSummary,
      total: totalAmount,
      consumerName: req.user?.name || '',
      consumerPhone,
      consumerAddress
    })

    // Optionally save an inquiry/message doc
    await db.collection('messages').add({
      orderId: ref.id,
      farmerId,
      consumerId: uid,
      createdAt: new Date().toISOString()
    })

    return res.json({ orderId: ref.id, whatsappMessage })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Farmer lists orders for their products
router.get('/farmer', verifyToken, requireRole('farmer'), async (req: any, res) => {
  try {
    const uid = req.uid
    const snapshot = await db.collection('orders').where('farmerId', '==', uid).orderBy('createdAt', 'desc').get()
    const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
    return res.json(orders)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Server error' })
  }
})

export default router
