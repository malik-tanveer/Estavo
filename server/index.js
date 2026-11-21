import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './db.js';
import { runSeedIfEmpty } from './seed.js';

import authRoutes from './routes/auth.js';
import marketplaceRoutes from './routes/marketplace.js';
import propertiesRoutes from './routes/properties.js';
import tenantsRoutes from './routes/tenants.js';
import financeRoutes from './routes/finance.js';
import operationsRoutes from './routes/operations.js';
import reportsRoutes from './routes/reports.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    product: 'ESTAVO',
    company: 'SOFOTONIC',
    tagline: 'Manage Properties. Simplify Living.',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/properties', propertiesRoutes);
app.use('/api/tenants', tenantsRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/operations', operationsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.use((req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

async function startServer() {
  await initDatabase();
  await runSeedIfEmpty();

  app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`  ESTAVO Backend Server running on port ${PORT}`);
    console.log(`  SOFOTONIC | Manage Properties. Simplify Living.`);
    console.log(`  API Health: http://localhost:${PORT}/api/health`);
    console.log(`=================================================`);
  });
}

startServer();
