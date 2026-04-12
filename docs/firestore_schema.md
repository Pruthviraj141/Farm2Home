Firestore Schema

Collections:
- users: user profile shared fields (uid, name, phone, role, city, address, createdAt)
- farmers: farmer-specific metadata (mirrors users for quick queries)
- consumers: consumer-specific metadata
- products: each doc belongs to a farmer; fields described below
- cart: optional per-consumer cart documents (or client-side)
- orders: orders created by consumers
- messages: inquiries and communication metadata

Product document fields:
- productId (doc id)
- farmerId
- farmerName
- name
- price
- quantityAvailable
- description
- category
- imageUrl
- deliveryAvailable (boolean)
- isAvailable (boolean)
- locationCity
- createdAt

Order document fields:
- orderId (doc id)
- consumerId
- farmerId
- items: [{ productId, qty }]
- itemsSummary: [{ name, quantity, amount }]
- totalAmount
- consumerPhone
- consumerAddress
- status (pending/confirmed/delivered/cancelled)
- createdAt

Indexes:
- products: composite index on (isAvailable asc, locationCity asc, createdAt desc)
- farmers: index on city for geo-like queries
- orders: index on farmerId + createdAt
