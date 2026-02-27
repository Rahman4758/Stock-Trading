const mongoose = require('mongoose');

const PortfolioSchema = new mongoose.Schema(
    {
        symbol: { type: String, required: true, unique: true, uppercase: true, trim: true },
        notes: { type: String },
        alertPrice: { type: Number },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Portfolio', PortfolioSchema);
