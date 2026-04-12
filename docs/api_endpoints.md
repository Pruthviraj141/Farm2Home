API Endpoints (REST)

Auth / Profile
- POST /api/auth/profile
  - Create user profile in Firestore after client signs up using Firebase Auth
  - Body: { uid, name, phone, role: 'farmer' | 'consumer', city, address }

Products
- GET /api/products?farmerId=&city=
  - List products (filter by farmer or city)
- POST /api/products
  - Create product (farmer only)
  - Auth: Bearer ID token
  - Body: product fields (server enforces farmerId = requester)
- PUT /api/products/:id
  - Update product (farmer only, owner)
- DELETE /api/products/:id
  - Delete product (farmer only, owner)

Orders
- POST /api/orders
  - Create order (consumer only)
  - Body: { farmerId, items: [{ productId, quantity }], consumerPhone, consumerAddress }
  - Returns: orderId, whatsappMessage (click-to-chat link)
- GET /api/orders/farmer
  - Get orders for authenticated farmer

Notes
- All protected endpoints require Firebase ID token in Authorization: Bearer <idToken>
- Role enforcement via server middleware and Firestore rules
