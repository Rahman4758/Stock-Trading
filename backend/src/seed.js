/**
 * Seed script — populates MongoDB with a sample list of Nifty 50 stocks
 * Run: node src/seed.js
 */
require('dotenv').config();
const { connectMongo } = require('./config/db');
const Stock = require('./models/Stock');

const STOCKS = [
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Energy', industry: 'Oil & Gas' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'Technology', industry: 'IT Services' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Financials', industry: 'Banking' },
    { symbol: 'INFY', name: 'Infosys Ltd', sector: 'Technology', industry: 'IT Services' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Financials', industry: 'Banking' },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', sector: 'Consumer Staples', industry: 'FMCG' },
    { symbol: 'ITC', name: 'ITC Ltd', sector: 'Consumer Staples', industry: 'FMCG' },
    { symbol: 'SBIN', name: 'State Bank of India', sector: 'Financials', industry: 'Banking' },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'Financials', industry: 'NBFC' },
    { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'Technology', industry: 'IT Services' },
    { symbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Financials', industry: 'Banking' },
    { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Financials', industry: 'Banking' },
    { symbol: 'LT', name: 'Larsen & Toubro Ltd', sector: 'Industrials', industry: 'Construction' },
    { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', sector: 'Technology', industry: 'IT Services' },
    { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', sector: 'Consumer Disc.', industry: 'Automobiles' },
    { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', sector: 'Healthcare', industry: 'Pharma' },
    { symbol: 'TITAN', name: 'Titan Company Ltd', sector: 'Consumer Disc.', industry: 'Jewellery' },
    { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', sector: 'Materials', industry: 'Cement' },
    { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', sector: 'Energy', industry: 'Oil & Gas' },
    { symbol: 'POWERGRID', name: 'Power Grid Corp of India', sector: 'Utilities', industry: 'Power' },
];

const seed = async () => {
    await connectMongo();
    let created = 0;
    for (const s of STOCKS) {
        const exists = await Stock.findOne({ symbol: s.symbol });
        if (!exists) {
            await Stock.create({ ...s, isActive: true });
            created++;
        }
    }
    console.log(`✅  Seeded ${created} new stocks (${STOCKS.length - created} already existed).`);
    process.exit(0);
};

seed().catch((e) => { console.error(e); process.exit(1); });
