require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();

// Keamanan & Middleware
app.use(helmet()); 

// PERBAIKAN CORS: Mengizinkan Live Server (port 5500) mengakses API
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(morgan('dev'));

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Terlalu banyak request dari IP ini, coba lagi nanti.'
});
app.use('/api', limiter);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CLOUDSTOCK API is running' });
});

// ==========================================
// ROUTES
// ==========================================
try {
  const authRoutes = require('./routes/authRoutes');
  app.use('/api/auth', authRoutes);
  
  const productRoutes = require('./routes/productRoutes');
  app.use('/api/products', productRoutes);
  
  const categoryRoutes = require('./routes/categoryRoutes');
  app.use('/api/categories', categoryRoutes);
  
  const supplierRoutes = require('./routes/supplierRoutes');
  app.use('/api/suppliers', supplierRoutes);
  
  const stockInRoutes = require('./routes/stockInRoutes');
  app.use('/api/stock-in', stockInRoutes);
  
  const stockOutRoutes = require('./routes/stockOutRoutes');
  app.use('/api/stock-out', stockOutRoutes);
  
  const userRoutes = require('./routes/userRoutes');
  app.use('/api/users', userRoutes);
  
  const dashboardRoutes = require('./routes/dashboardRoutes');
  app.use('/api/dashboard', dashboardRoutes);

  console.log("✅ Semua Routes berhasil dimuat.");
} catch (e) {
  console.error("❌ ERROR saat memuat Routes:", e.message);
}

// Error Handler
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// Jalankan Server (Tambahan '0.0.0.0' untuk Cloud Deployment)
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Server CLOUDSTOCK berjalan di port ${PORT}`);
  console.log(`🌐 Mode: ${process.env.NODE_ENV || 'development'}\n`);
});