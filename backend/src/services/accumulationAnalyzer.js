const FiiDiiData = require('../models/FiiDiiData');
const BulkDeal = require('../models/BulkDeal');
const Institution = require('../models/Institution');

class AccumulationAnalyzer {
    /**
     * Calculate composite accumulation score (0-100).
     * @param {string} symbol - Stock symbol
     * @param {number} days - Number of days to look back
     * @returns {Promise<Object>} - Analysis result
     */
    async calculateAccumulationScore(symbol, days = 20) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);

        const fiiScore = await this._scoreFiiFlow(symbol, startDate, endDate);
        const bulkScore = await this._scoreBulkDeals(symbol, startDate, endDate);

        // Components: FII/DII Flow — 40%, Bulk Deals — 30%
        // Total possible weighted score = 0.4 * 100 + 0.3 * 100 = 70
        const totalScore = (fiiScore * 0.4) + (bulkScore * 0.3);
        const normalized = Math.min(100.0, (totalScore / 0.7));

        return {
            symbol: symbol.toUpperCase(),
            score: parseFloat(normalized.toFixed(2)),
            components: {
                fii_flow_score: fiiScore,
                bulk_deal_score: bulkScore,
            },
            interpretation: this._interpretScore(normalized),
        };
    }

    async _scoreFiiFlow(symbol, startDate, endDate) {
        const docs = await FiiDiiData.find({
            symbol: symbol.toUpperCase(),
            date: { $gte: startDate, $lte: endDate }
        }).lean();

        if (!docs || docs.length === 0) {
            return 50.0;
        }

        const netFlow = docs.reduce((acc, curr) => acc + (curr.fiiNet || 0), 0);
        const threshold = 1000000000; // 10 Cr in paise

        if (netFlow > threshold) {
            return 100.0;
        } else if (netFlow < -threshold) {
            return 0.0;
        } else {
            return 50.0 + (netFlow / threshold) * 50.0;
        }
    }

    async _scoreBulkDeals(symbol, startDate, endDate) {
        // Find smart money institution ids (tier <= 2)
        const smartMoneyInstitutions = await Institution.find({ tier: { $lte: 2 } }).select('_id').lean();
        const smartMoneyIds = smartMoneyInstitutions.map(inst => inst._id);

        const deals = await BulkDeal.find({
            symbol: symbol.toUpperCase(),
            date: { $gte: startDate, $lte: endDate },
            institutionId: { $in: smartMoneyIds }
        }).lean();

        if (!deals || deals.length === 0) {
            return 50.0;
        }

        let buyValue = 0;
        let sellValue = 0;

        deals.forEach(deal => {
            if (deal.dealType === 'BUY') {
                buyValue += (deal.dealValue || 0);
            } else if (deal.dealType === 'SELL') {
                sellValue += (deal.dealValue || 0);
            }
        });

        const total = buyValue + sellValue;
        if (total === 0) {
            return 50.0;
        }

        return (buyValue / total) * 100.0;
    }

    _interpretScore(score) {
        if (score >= 80) return "Strong Accumulation";
        if (score >= 60) return "Mild Accumulation";
        if (score <= 20) return "Strong Distribution";
        if (score <= 40) return "Mild Distribution";
        return "Neutral";
    }
}

module.exports = new AccumulationAnalyzer();
