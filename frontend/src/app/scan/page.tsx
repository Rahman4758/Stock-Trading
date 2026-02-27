"use client"

import { useEffect, useState } from "react"
import { getLatestScan, StockRecommendation } from "@/lib/api"
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RefreshCw, ArrowUpRight } from "lucide-react"
import Link from "next/link"

export default function ScanPage() {
    const [stocks, setStocks] = useState<StockRecommendation[]>([])
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const data = await getLatestScan(50) // Get stocks with score > 50
            setStocks(data)
        } catch (error) {
            console.error("Failed to fetch scan results", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Market Scan</h2>
                    <p className="text-muted-foreground">
                        Daily institutional accumulation scan results.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={fetchData} disabled={loading}>
                        <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Accumulation Screener</CardTitle>
                    <CardDescription>
                        Stocks sorted by Smart Money Accumulation Score.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Symbol</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>FII Flow</TableHead>
                                <TableHead>Bulk Deals</TableHead>
                                <TableHead>Recommendation</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        Loading scan results...
                                    </TableCell>
                                </TableRow>
                            ) : stocks.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No stocks found matching criteria.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                stocks.map((stock) => (
                                    <TableRow key={stock.symbol}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-xs text-primary">
                                                    {stock.symbol[0]}
                                                </div>
                                                {stock.symbol}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={stock.accumulation_score.score >= 80 ? "success" : "secondary"}>
                                                {stock.accumulation_score.score}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {stock.accumulation_score.components.fii_flow_score.toFixed(0)}
                                        </TableCell>
                                        <TableCell>
                                            {stock.accumulation_score.components.bulk_deal_score.toFixed(0)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                stock.recommendation === 'STRONG_BUY' ? 'success' :
                                                    stock.recommendation === 'BUY' ? 'success' :
                                                        stock.recommendation === 'AVOID' ? 'destructive' : 'secondary'
                                            }>
                                                {stock.recommendation.replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={`/stocks/${stock.symbol}`}>
                                                    View Details <ArrowUpRight className="ml-2 h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
