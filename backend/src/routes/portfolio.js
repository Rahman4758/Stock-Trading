const express = require('express');
const router = express.Router();
const Portfolio = require('../models/Portfolio');
const Stock = require('../models/Stock');
const axios = require('axios');
require('dotenv').config();

const ANALYSIS_URL = process.env.ANALYSIS_SERVICE_URL || 'http://localhost:5001';

// GET /api/v1/portfolio
router.get('/', async (req, res) => {
    const items = await Portfolio.find().sort({ createdAt: -1 });

    const results = await Promise.all(
        items.map(async (item) => {
            try {
                const { data } = await axios.get(`${ANALYSIS_URL}/analyze/${item.symbol}`);
                let recommendation = 'HOLD';
                if (data.score >= 85) recommendation = 'STRONG_BUY';
                else if (data.score >= 70) recommendation = 'BUY';
                else if (data.score < 40) recommendation = 'AVOID';
                return { ...item.toObject(), analysis: { ...data, recommendation } };
            } catch {
                return { ...item.toObject(), analysis: null };
            }
        })
    );

    res.json(results);
});

// POST /api/v1/portfolio
router.post('/', async (req, res) => {
    const { symbol, notes, alertPrice } = req.body;
    if (!symbol) return res.status(400).json({ detail: 'symbol is required' });

    const existing = await Portfolio.findOne({ symbol: symbol.toUpperCase() });
    if (existing) return res.status(400).json({ detail: 'Stock already in portfolio' });

    const item = await Portfolio.create({ symbol: symbol.toUpperCase(), notes, alertPrice });
    res.status(201).json(item);
});

// DELETE /api/v1/portfolio/:symbol
router.delete('/:symbol', async (req, res) => {
    const item = await Portfolio.findOneAndDelete({ symbol: req.params.symbol.toUpperCase() });
    if (!item) return res.status(404).json({ detail: 'Stock not found in portfolio' });
    res.json(item);
});

module.exports = router;
