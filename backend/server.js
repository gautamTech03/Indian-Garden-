
import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());

// Home route
app.get('/', (req, res) => {
  res.send('🌿 Indian Garden Backend is running!');
});

// Customer authentication
app.use('/api/auth', authRoutes);

// Customer routes
app.use('/api/users', userRoutes);
app.use('/api/users/addresses', addressRoutes);

// Public category routes
app.use('/api/categories', categoryRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Indian Garden server running on port ${PORT}`);
});
