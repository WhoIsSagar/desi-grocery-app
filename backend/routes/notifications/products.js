const express = require('express');

module.exports = (db) => {
  const router = express.Router();

  // GET /api/products — list all products (with optional category filter)
  router.get('/', async (req, res) => {
    try {
      let query = db.collection('products');
      if (req.query.category && req.query.category !== 'all') {
        query = query.where('category', '==', req.query.category);
      }
      if (req.query.inStock === 'true') {
        query = query.where('inStock', '==', true);
      }
      const snapshot = await query.limit(100).get();
      const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(products);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  // GET /api/products/:id
  router.get('/:id', async (req, res) => {
    try {
      const doc = await db.collection('products').doc(req.params.id).get();
      if (!doc.exists) return res.status(404).json({ error: 'Product not found' });
      res.json({ id: doc.id, ...doc.data() });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch product' });
    }
  });

  return router;
};
