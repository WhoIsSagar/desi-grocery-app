const express = require('express');

module.exports = (db, admin) => {
  const router = express.Router();

  // POST /api/orders — place a new order
  router.post('/', async (req, res) => {
    try {
      const { items, deliveryAddress, total, couponCode, paymentMethod } = req.body;
      const userId = req.user.uid;

      if (!items?.length || !deliveryAddress || !total) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const orderData = {
        userId,
        items,
        deliveryAddress,
        total,
        couponCode: couponCode || null,
        paymentMethod: paymentMethod || 'cash',
        status: 'placed',
        timeline: [{
          status: 'placed',
          time: new Date().toISOString(),
          message: 'Order placed successfully!',
        }],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
        deliveryLocation: null,
      };

      const ref = await db.collection('orders').add(orderData);

      // Send push notification to store admin (optional)
      // await sendAdminNotification(ref.id, userId);

      res.status(201).json({ id: ref.id, ...orderData });
    } catch (err) {
      console.error('Place order error:', err);
      res.status(500).json({ error: 'Failed to place order' });
    }
  });

  // GET /api/orders — get user's orders
  router.get('/', async (req, res) => {
    try {
      const snapshot = await db.collection('orders')
        .where('userId', '==', req.user.uid)
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get();

      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch orders' });
    }
  });

  // GET /api/orders/:id — get single order
  router.get('/:id', async (req, res) => {
    try {
      const doc = await db.collection('orders').doc(req.params.id).get();
      if (!doc.exists) return res.status(404).json({ error: 'Order not found' });
      const order = { id: doc.id, ...doc.data() };
      if (order.userId !== req.user.uid) return res.status(403).json({ error: 'Forbidden' });
      res.json(order);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch order' });
    }
  });

  // PATCH /api/orders/:id/status — update order status (admin only)
  router.patch('/:id/status', async (req, res) => {
    try {
      const { status, location, message } = req.body;
      const validStatuses = ['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const updateData = {
        status,
        timeline: admin.firestore.FieldValue.arrayUnion({
          status,
          time: new Date().toISOString(),
          message: message || `Order ${status.replace(/_/g, ' ')}`,
        }),
      };
      if (location) updateData.deliveryLocation = location;

      await db.collection('orders').doc(req.params.id).update(updateData);

      // Push notification to customer
      const doc = await db.collection('orders').doc(req.params.id).get();
      const order = doc.data();
      const userDoc = await db.collection('users').doc(order.userId).get();
      const fcmToken = userDoc.data()?.fcmToken;
      if (fcmToken) {
        await admin.messaging().send({
          token: fcmToken,
          notification: {
            title: getStatusTitle(status),
            body: message || getStatusMessage(status),
          },
          data: { orderId: req.params.id, status },
        });
      }

      res.json({ success: true });
    } catch (err) {
      console.error('Update status error:', err);
      res.status(500).json({ error: 'Failed to update status' });
    }
  });

  function getStatusTitle(status) {
    const titles = {
      confirmed: '✅ Order Confirmed!',
      preparing: '📦 Packing your order',
      out_for_delivery: '🚗 Out for Delivery!',
      delivered: '🎉 Order Delivered!',
      cancelled: '❌ Order Cancelled',
    };
    return titles[status] || 'Order Update';
  }

  function getStatusMessage(status) {
    const messages = {
      confirmed: 'Your order has been confirmed by the store.',
      preparing: 'Your items are being carefully packed.',
      out_for_delivery: 'Your driver is on the way. Should arrive in 15-20 mins!',
      delivered: 'Enjoy your desi goodies! 🌶️',
      cancelled: 'Your order has been cancelled. Contact us for support.',
    };
    return messages[status] || 'Your order status has been updated.';
  }

  return router;
};
