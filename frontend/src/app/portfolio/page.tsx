"use client"

import { useEffect, useState } from "react"
import { getPortfolio, removeFromPortfolio, PortfolioItem, addToPortfolio } from "@/lib/api"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, RefreshCw, ArrowUpRight } from "lucide-react"
import Link from "next/link"

export default function PortfolioPage() {
    const [items, setItems] = useState<PortfolioItem[]>([])
    const [loading, setLoading] = useState(true)
    const [newSymbol, setNewSymbol] = useState("")

    const fetchData = async () => {
        setLoading(true)
        try {
            const data = await getPortfolio()
            setItems(data)
        } catch (error) {
            console.error("Failed to fetch portfolio", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleRemove = async (symbol: string) => {
        try {
            await removeFromPortfolio(symbol)
            setItems(items.filter(i => i.symbol !== symbol))
        } catch (error) {
            console.error("Failed to remove item", error)
        }
    }

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newSymbol) return
        try {
            await addToPortfolio(newSymbol.toUpperCase())
            setNewSymbol("")
            fetchData()
        } catch (error) {
            console.error("Failed to add item", error)
            alert("Failed to add stock. It might not exist in the database or is already in portfolio.")
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Portfolio</h2>
                    <p className="text-muted-foreground">
                        Track your watchlist and holdings with smart money insights.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={fetchData} disabled={loading}>
                        <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Your Holdings</CardTitle>
                        <CardDescription>
                            Real-time analysis of your portfolio stocks.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Symbol</TableHead>
                                    <TableHead>Score</TableHead>
                                    <TableHead>Analysis</TableHead>
                                    <TableHead>Recommendation</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            Loading portfolio...
                                        </TableCell>
                                    </TableRow>
                                ) : items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            Your portfolio is empty. Add stocks to track.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    items.map((item) => (
                                        <TableRow key={item.symbol}>
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-xs text-primary">
                                                        {item.symbol[0]}
                                                    </div>
                                                    <Link href={`/stocks/${item.symbol}`} className="hover:underline">
                                                        {item.symbol}
                                                    </Link>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {item.analysis ? (
                                                    <Badge variant={item.analysis.accumulation_score.score >= 80 ? "success" : "secondary"}>
                                                        {item.analysis.accumulation_score.score}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {item.analysis ? (
                                                    <div className="text-xs text-muted-foreground">
                                                        Flow: {item.analysis.accumulation_score.components.fii_flow_score.toFixed(0)} |
                                                        Bulk: {item.analysis.accumulation_score.components.bulk_deal_score.toFixed(0)}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">No data</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {item.analysis ? (
                                                    <Badge variant={
                                                        item.analysis.recommendation === 'STRONG_BUY' ? 'success' :
                                                            item.analysis.recommendation === 'BUY' ? 'success' :
                                                                item.analysis.recommendation === 'AVOID' ? 'destructive' : 'secondary'
                                                    }>
                                                        {item.analysis.recommendation.replace('_', ' ')}
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline">Unknown</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button variant="ghost" size="icon" asChild>
                                                        <Link href={`/stocks/${item.symbol}`}>
                                                            <ArrowUpRight className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => handleRemove(item.symbol)}>
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Add Stock</CardTitle>
                        <CardDescription>Add a stock symbol to your watchlist.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAdd} className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Symbol (e.g. RELIANCE)"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={newSymbol}
                                onChange={(e) => setNewSymbol(e.target.value)}
                            />
                            <Button type="submit">
                                <Plus className="h-4 w-4" />
                            </Button>
                        </form>
                        <div className="mt-4 text-sm text-muted-foreground">
                            <p>Enter NSE symbol exactly as it appears on the exchange.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
