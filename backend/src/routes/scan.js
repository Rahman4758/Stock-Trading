const express = require('express');
const router = express.Router();
const axios = require('axios');
const Stock = require('../models/Stock');
require('dotenv').config();

const ANALYSIS_URL = process.env.ANALYSIS_SERVICE_URL || 'http://localhost:5001';

// GET /api/v1/scan/latest?min_score=60
router.get('/latest', async (req, res) => {
    const minScore = parseFloat(req.query.min_score) || 60.0;

    // Fetch top 20 active stocks
    const stocks = await Stock.find({ isActive: true }).limit(20).select('symbol name sector');

    const results = [];
    for (const stock of stocks) {
        try {
            const { data } = await axios.get(`${ANALYSIS_URL}/analyze/${stock.symbol}`);
            if (data.score >= minScore) {
                let recommendation = 'HOLD';
                if (data.score >= 85) recommendation = 'STRONG_BUY';
                else if (data.score >= 70) recommendation = 'BUY';

                results.push({
                    symbol: stock.symbol,
                    name: stock.name,
                    sector: stock.sector,
                    accumulation_score: data,
                    current_price: 0.0,
                    recommendation,
                });
            }
        } catch {
            // Skip stocks where analysis fails
        }
    }

    results.sort((a, b) => b.accumulation_score.score - a.accumulation_score.score);
    res.json(results);
});

module.exports = router;
