const cron = require('node-cron');
const FiiDiiCollector = require('../collectors/fiiDii');
const BulkDealsCollector = require('../collectors/bulkDeals');

/**
 * Daily pipeline:
 * Runs Monday–Friday at 18:30 IST (13:00 UTC)
 * Collects FII/DII data + Bulk Deals and saves to MongoDB
 */
const scheduleDailyPipeline = () => {
    // Cron: 30 13 * * 1-5  (Mon-Fri at 13:30 UTC = 18:30 IST)
    cron.schedule('30 13 * * 1-5', async () => {
        console.log('\n⏰  [Scheduler] Daily pipeline triggered at', new Date().toISOString());
        await runPipeline();
    }, { timezone: 'UTC' });

    console.log('⏰  [Scheduler] Daily pipeline scheduled — Mon–Fri at 18:30 IST');
};

const runPipeline = async () => {
    console.log('\n=== InstitutionalEdge Daily Pipeline ===');

    // Step 1: FII/DII
    console.log('\n[1/2] Collecting FII/DII data...');
    const fiiCollector = new FiiDiiCollector();
    const fiiStats = await fiiCollector.collect({ days: 2 });
    console.log('[1/2] FII/DII Done:', fiiStats);

    // Step 2: Bulk Deals
    console.log('\n[2/2] Collecting Bulk Deals...');
    const bulkCollector = new BulkDealsCollector();
    const bulkStats = await bulkCollector.collect({ days: 1 });
    console.log('[2/2] Bulk Deals Done:', bulkStats);

    console.log('\n✅  Pipeline completed at', new Date().toISOString());
};

module.exports = { scheduleDailyPipeline, runPipeline };
