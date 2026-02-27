"use client"

import { useEffect, useState } from "react"
import { getSectorAnalysis, getMarketBreadth, SectorAnalysis, MarketBreadth } from "@/lib/api"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Activity, TrendingUp, TrendingDown, Minus } from "lucide-react"

export default function AnalysisPage() {
    const [sectors, setSectors] = useState<SectorAnalysis[]>([])
    const [breadth, setBreadth] = useState<MarketBreadth | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const [sectorData, breadthData] = await Promise.all([
                    getSectorAnalysis(),
                    getMarketBreadth()
                ])
                setSectors(sectorData)
                setBreadth(breadthData)
            } catch (error) {
                console.error("Failed to fetch analysis", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'LEADING': return 'success'
            case 'IMPROVING': return 'warning' // yellow / blue
            case 'WEAKENING': return 'warning' // orange
            case 'LAGGING': return 'destructive'
            default: return 'secondary'
        }
    }

    if (loading) return <div className="flex justify-center items-center h-96">Loading Analysis...</div>

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Market Analysis</h2>
                <p className="text-muted-foreground">
                    Deep dive into relative strength and market breadth.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Advance/Decline</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{breadth?.advance_decline_ratio}</div>
                        <p className="text-xs text-muted-foreground">Ratio &gt; 1.0 is bullish</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Stocks &gt; 50 DMA</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{breadth?.stocks_above_50dma}%</div>
                        <p className="text-xs text-muted-foreground">Short-term breadth</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Stocks &gt; 200 DMA</CardTitle>
                        <TrendingUp className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{breadth?.stocks_above_200dma}%</div>
                        <p className="text-xs text-muted-foreground">Long-term breadth</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New Highs - Lows</CardTitle>
                        <Minus className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{breadth?.new_highs_lows}</div>
                        <p className="text-xs text-muted-foreground">Net expansion</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Sector Rotation (RRG)</CardTitle>
                        <CardDescription>
                            Sectors ranked by Relative Strength (RS) and Momentum.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Sector</TableHead>
                                    <TableHead>RS Score</TableHead>
                                    <TableHead>Momentum</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Trend</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sectors.map((sector) => (
                                    <TableRow key={sector.sector}>
                                        <TableCell className="font-medium">{sector.sector}</TableCell>
                                        <TableCell>{sector.rs_score}</TableCell>
                                        <TableCell>
                                            <span className={sector.momentum > 0 ? "text-green-500" : "text-red-500"}>
                                                {sector.momentum > 0 ? "+" : ""}{sector.momentum}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={
                                                sector.status === 'LEADING' ? 'success' :
                                                    sector.status === 'LAGGING' ? 'destructive' : 'secondary'
                                            }>
                                                {sector.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {sector.status === 'LEADING' && <TrendingUp className="ml-auto h-4 w-4 text-green-500" />}
                                            {sector.status === 'WEAKENING' && <TrendingDown className="ml-auto h-4 w-4 text-yellow-500" />}
                                            {sector.status === 'IMPROVING' && <TrendingUp className="ml-auto h-4 w-4 text-blue-500" />}
                                            {sector.status === 'LAGGING' && <TrendingDown className="ml-auto h-4 w-4 text-red-500" />}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
