"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { getStockDetail, getStockAnalysis, Stock, StockRecommendation } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, RefreshCw, AlertTriangle } from "lucide-react"
import Link from "next/link"

export default function StockDetailPage() {
    const { symbol } = useParams()
    const [stock, setStock] = useState<Stock | null>(null)
    const [analysis, setAnalysis] = useState<StockRecommendation | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!symbol) return

        const fetchData = async () => {
            setLoading(true)
            try {
                const symbolStr = Array.isArray(symbol) ? symbol[0] : symbol
                const [stockData, analysisData] = await Promise.all([
                    getStockDetail(symbolStr),
                    getStockAnalysis(symbolStr)
                ])
                setStock(stockData)
                setAnalysis(analysisData)
            } catch (err) {
                console.error("Failed to fetch stock data", err)
                setError("Failed to load stock data. Please checking if the symbol exists.")
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [symbol])

    if (loading) return <div className="flex h-96 items-center justify-center">Loading analysis...</div>
    if (error) return (
        <div className="flex flex-col h-96 items-center justify-center gap-4 text-destructive">
            <AlertTriangle className="h-12 w-12" />
            <p>{error}</p>
            <Button asChild variant="outline"><Link href="/">Go Back</Link></Button>
        </div>
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{stock?.symbol}</h1>
                    <p className="text-muted-foreground">{stock?.name}</p>
                </div>
                <div className="ml-auto flex items-center gap-2">
                    <Button variant="outline" size="sm">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Refresh Data
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Smart Money Analysis</CardTitle>
                        <CardDescription>Composite score based on institutional flow.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-8">
                            <div className="flex flex-col items-center">
                                <div className="relative flex items-center justify-center h-32 w-32 rounded-full border-4 border-primary/20">
                                    <span className="text-4xl font-bold text-primary">{analysis?.accumulation_score.score}</span>
                                    <span className="absolute text-xs text-muted-foreground -bottom-6">Score</span>
                                </div>
                            </div>
                            <div className="space-y-4 flex-1">
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium">FII Flow</span>
                                        <span className="text-sm text-muted-foreground">{analysis?.accumulation_score.components.fii_flow_score}/100</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500"
                                            style={{ width: `${analysis?.accumulation_score.components.fii_flow_score}%` }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium">Bulk Deals</span>
                                        <span className="text-sm text-muted-foreground">{analysis?.accumulation_score.components.bulk_deal_score}/100</span>
                                    </div>
                                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-purple-500"
                                            style={{ width: `${analysis?.accumulation_score.components.bulk_deal_score}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-muted/50 rounded-lg">
                            <h4 className="font-semibold mb-2">Interpretation</h4>
                            <p className="text-sm text-muted-foreground">
                                {analysis?.accumulation_score.interpretation}. The stock is showing signals of
                                <span className="font-medium text-foreground"> {analysis?.recommendation.replace('_', ' ')}</span>.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Key Metrics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between py-2 border-b">
                            <span className="text-muted-foreground">Sector</span>
                            <span className="font-medium">{stock?.sector}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                            <span className="text-muted-foreground">Industry</span>
                            <span className="font-medium">{stock?.industry || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                            <span className="text-muted-foreground">Market Cap</span>
                            <span className="font-medium">₹{stock?.market_cap ? (stock.market_cap / 10000000).toFixed(0) + ' Cr' : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b">
                            <span className="text-muted-foreground">F&O Enabled</span>
                            <Badge variant={stock?.is_fno ? "default" : "secondary"}>
                                {stock?.is_fno ? "Yes" : "No"}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
