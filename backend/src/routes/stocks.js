const express = require('express');
const router = express.Router();
const Stock = require('../models/Stock');
const axios = require('axios');
require('dotenv').config();

const ANALYSIS_URL = process.env.ANALYSIS_SERVICE_URL || 'http://localhost:5001';

// GET /api/v1/stocks — list all active stocks
router.get('/', async (req, res) => {
    const { skip = 0, limit = 100 } = req.query;
    const stocks = await Stock.find({ isActive: true })
        .skip(Number(skip))
        .limit(Number(limit))
        .select('-__v');
    res.json(stocks);
});

// GET /api/v1/stocks/:symbol — stock detail
router.get('/:symbol', async (req, res) => {
    const stock = await Stock.findOne({ symbol: req.params.symbol.toUpperCase() });
    if (!stock) return res.status(404).json({ detail: 'Stock not found' });
    res.json(stock);
});

// GET /api/v1/stocks/:symbol/analysis — full analysis via Flask microservice
router.get('/:symbol/analysis', async (req, res) => {
    const symbol = req.params.symbol.toUpperCase();
    const stock = await Stock.findOne({ symbol });
    if (!stock) return res.status(404).json({ detail: 'Stock not found' });

    const { data } = await axios.get(`${ANALYSIS_URL}/analyze/${symbol}`);
    res.json(data);
});

module.exports = router;
