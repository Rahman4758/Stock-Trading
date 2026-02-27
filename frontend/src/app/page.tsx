"use client"

import { useEffect, useState } from "react"
import { getLatestScan, StockRecommendation } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, TrendingUp, Users, Activity } from "lucide-react"
import Link from "next/link"

export default function Dashboard() {
  const [opportunities, setOpportunities] = useState<StockRecommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getLatestScan()
        setOpportunities(data)
      } catch (error) {
        console.error("Failed to fetch scan results", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Real-time institutional activity and smart money tracking.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Smart Money Inflow</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹1,240 Cr</div>
            <p className="text-xs text-muted-foreground">
              +12% from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">FII Net Flow</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">-₹450 Cr</div>
            <p className="text-xs text-muted-foreground">
              Selling pressure continues
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Opportunities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{opportunities.length}</div>
            <p className="text-xs text-muted-foreground">
              Stocks with &gt;60 accumulation score
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Market Sentiment</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Neutral</div>
            <p className="text-xs text-muted-foreground">
              Advance/Decline Ratio: 0.95
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Top Accumulation Opportunities</CardTitle>
            <CardDescription>
              Stocks showing strong institutional buying interest today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-40">Loading...</div>
            ) : (
              <div className="space-y-4">
                {opportunities.slice(0, 5).map((stock) => (
                  <div
                    key={stock.symbol}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {stock.symbol[0]}
                      </div>
                      <div>
                        <Link href={`/stocks/${stock.symbol}`} className="font-medium hover:underline">
                          {stock.symbol}
                        </Link>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>Score: {stock.accumulation_score.score}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={stock.recommendation === 'STRONG_BUY' ? 'success' : 'default'}>
                        {stock.recommendation.replace('_', ' ')}
                      </Badge>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
                {opportunities.length === 0 && (
                  <div className="text-center py-4 text-muted-foreground">No opportunities found with current criteria.</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Sector Rotation</CardTitle>
            <CardDescription>
              Real-time sector performance relative to Nifty.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Mock Data for now */}
              {['Nifty Bank', 'Nifty IT', 'Nifty Auto', 'Nifty Pharma'].map((sector) => (
                <div key={sector} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{sector}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-500 font-medium">+1.2%</span>
                    <Badge variant="outline">Leading</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
