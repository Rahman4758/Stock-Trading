import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface Stock {
    id: number;
    symbol: string;
    name: string;
    sector: string;
    market_cap: number;
    is_active: boolean;
}

export interface AccumulationScore {
    symbol: string;
    score: number;
    components: {
        fii_flow_score: number;
        bulk_deal_score: number;
    };
    interpretation: string;
}

export interface StockRecommendation {
    symbol: string;
    accumulation_score: AccumulationScore;
    recommendation: string;
    current_price: number;
}

export interface PortfolioItem {
    id: number;
    symbol: string;
    quantity: number;
    avg_price: number;
    added_at: string;
    analysis?: StockRecommendation;
}

export interface SectorAnalysis {
    sector: string;
    rs_score: number;
    momentum: number;
    status: string;
}

export interface MarketBreadth {
    advance_decline_ratio: number;
    stocks_above_50dma: number;
    stocks_above_200dma: number;
    new_highs_lows: number;
}

export const getStocks = async () => {
    const response = await api.get<Stock[]>('/stocks');
    return response.data;
};

export const getStockDetail = async (symbol: string) => {
    const response = await api.get<Stock>(`/stocks/${symbol}`);
    return response.data;
};

export const getStockAnalysis = async (symbol: string) => {
    const response = await api.get<StockRecommendation>(`/stocks/${symbol}/analysis`);
    return response.data;
};

export const getLatestScan = async (minScore: number = 60) => {
    const response = await api.get<StockRecommendation[]>('/scan/latest', {
        params: { min_score: minScore }
    });
    return response.data;
};

export const getPortfolio = async () => {
    const response = await api.get<PortfolioItem[]>('/portfolio');
    return response.data;
};

export const addToPortfolio = async (symbol: string, quantity: number = 0, avg_price: number = 0) => {
    const response = await api.post<PortfolioItem>('/portfolio', { symbol, quantity, avg_price });
    return response.data;
};

export const removeFromPortfolio = async (symbol: string) => {
    const response = await api.delete<PortfolioItem>(`/portfolio/${symbol}`);
    return response.data;
};

export const getSectorAnalysis = async () => {
    const response = await api.get<SectorAnalysis[]>('/analysis/sectors');
    return response.data;
};

export const getMarketBreadth = async () => {
    const response = await api.get<MarketBreadth>('/analysis/market-breadth');
    return response.data;
};

export default api;
