require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const admin = require('firebase-admin');

// --- Firebase Admin init ---
const serviceAccount = require('./serviceAccountKey.json'); // Download from Firebase console
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();

const app = express();
app.use(helmet());
app.use(cors({ origin: '*' })); // Lock this down in production
app.use(express.json());

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api', limiter);

// --- Auth middleware ---
const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = await admin.auth().verifyIdToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// --- Routes ---
app.use('/api/products', require('./routes/products')(db));
app.use('/api/orders', authenticate, require('./routes/orders')(db, admin));

// --- Health check ---
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'desi-grocer-backend' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🌶️  Desi Grocer backend running on port ${PORT}`));
