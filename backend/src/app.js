require('express-async-errors');
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { connectMongo, redisClient } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const stocksRouter = require('./routes/stocks');
const scanRouter = require('./routes/scan');
const portfolioRouter = require('./routes/portfolio');
const analysisRouter = require('./routes/analysis');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ message: 'InstitutionalEdge MERN API is running 🚀' }));

app.use('/api/v1/stocks', stocksRouter);
app.use('/api/v1/scan', scanRouter);
app.use('/api/v1/portfolio', portfolioRouter);
app.use('/api/v1/analysis', analysisRouter);

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Boot ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;

const start = async () => {
    await connectMongo();
    try { await redisClient.connect(); } catch { /* Redis optional */ }
    app.listen(PORT, () => {
        console.log(`\n🚀  InstitutionalEdge API running → http://localhost:${PORT}`);
        console.log(`📄  Routes:`);
        console.log(`    GET  /api/v1/stocks`);
        console.log(`    GET  /api/v1/stocks/:symbol`);
        console.log(`    GET  /api/v1/stocks/:symbol/analysis`);
        console.log(`    GET  /api/v1/scan/latest`);
        console.log(`    GET  /api/v1/portfolio`);
        console.log(`    POST /api/v1/portfolio`);
        console.log(`    DEL  /api/v1/portfolio/:symbol`);
        console.log(`    GET  /api/v1/analysis/:symbol\n`);
    });
};

start();
