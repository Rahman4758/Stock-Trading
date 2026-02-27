const BaseCollector = require('./base');
const FiiDiiData = require('../models/FiiDiiData');
const Stock = require('../models/Stock');

class FiiDiiCollector extends BaseCollector {
    constructor() {
        super({
            sourceName: 'NSE_FIIDII',
            baseUrl: 'https://www.nseindia.com',
            rateLimitCalls: 5,
            rateLimitPeriod: 60000,
        });
    }

    /**
     * Collect stock-level participant data (FII/DII) for a symbol
     */
    async collectStockData(symbol, fromDate, toDate) {
        const fmt = (d) =>
            `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;

        try {
            const data = await this.request('GET', '/api/snapshot-capital-market-participant', {
                symbol,
                fromDate: fmt(fromDate),
                toDate: fmt(toDate),
            });

            const records = [];
            for (const item of data?.fiidiiTradingData || []) {
                const date = new Date(item.date.split('-').reverse().join('-')); // dd-MMM-YYYY → JS Date
                records.push({
                    date,
                    symbol,
                    fiiGrossBuy: Math.round(parseFloat(item.fii?.buyValue || 0) * 100),
                    fiiGrossSell: Math.round(parseFloat(item.fii?.sellValue || 0) * 100),
                    fiiNet: Math.round(parseFloat(item.fii?.netValue || 0) * 100),
                    diiGrossBuy: Math.round(parseFloat(item.dii?.buyValue || 0) * 100),
                    diiGrossSell: Math.round(parseFloat(item.dii?.sellValue || 0) * 100),
                    diiNet: Math.round(parseFloat(item.dii?.netValue || 0) * 100),
                });
            }
            return records;
        } catch (err) {
            console.debug(`[FiiDii] No data for ${symbol}: ${err.message}`);
            return [];
        }
    }

    /**
     * Main collect method — loops all active stocks, upserts FiiDiiData docs
     */
    async collect({ symbols = null, days = 5 } = {}) {
        await this.initCookies();

        if (!symbols) {
            const stocks = await Stock.find({ isActive: true }).select('symbol');
            symbols = stocks.map((s) => s.symbol);
        }

        const toDate = new Date();
        const fromDate = new Date(toDate.getTime() - days * 24 * 60 * 60 * 1000);

        let totalRecords = 0;
        const failed = [];

        for (const symbol of symbols) {
            try {
                const records = await this.collectStockData(symbol, fromDate, toDate);
                if (!records.length) continue;

                for (const rec of records) {
                    rec.combinedNet = rec.fiiNet + rec.diiNet;
                    await FiiDiiData.findOneAndUpdate(
                        { date: rec.date, symbol: rec.symbol },
                        { $set: rec },
                        { upsert: true, new: true }
                    );
                }
                totalRecords += records.length;
                console.log(`[FiiDii] ${symbol}: ${records.length} records saved`);
            } catch (err) {
                console.error(`[FiiDii] Failed ${symbol}: ${err.message}`);
                failed.push(symbol);
            }
        }

        return { count: totalRecords, symbolsProcessed: symbols.length - failed.length, failed };
    }
}

module.exports = FiiDiiCollector;
