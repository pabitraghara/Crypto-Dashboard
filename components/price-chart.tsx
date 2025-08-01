"use client"

import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { coingeckoApi, MarketChartData } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'

interface PriceChartProps {
    coinId: string
}

interface ChartDataPoint {
    timestamp: number
    price: number
    date: string
    formattedDate: string
}

const timeRanges = [
    { label: '24H', days: 1 },
    { label: '7D', days: 7 },
    { label: '30D', days: 30 },
    { label: '90D', days: 90 },
]

export function PriceChart({ coinId }: PriceChartProps) {
    const [chartData, setChartData] = useState<ChartDataPoint[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [selectedRange, setSelectedRange] = useState(7)

    useEffect(() => {
        const fetchChartData = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await coingeckoApi.getCoinMarketChart(coinId, selectedRange)

                const formattedData: ChartDataPoint[] = data.prices.map(([timestamp, price]) => {
                    const date = new Date(timestamp)
                    return {
                        timestamp,
                        price,
                        date: date.toISOString(),
                        formattedDate: selectedRange === 1
                            ? date.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })
                            : date.toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                            })
                    }
                })

                setChartData(formattedData)
            } catch (err) {
                console.error('Error fetching chart data:', err)
                let errorMessage = 'Failed to fetch chart data'

                // Provide more specific error messages
                if (err instanceof Error) {
                    if (err.message.includes('timeout') || err.message.includes('UND_ERR_CONNECT_TIMEOUT')) {
                        errorMessage = 'Request timed out. Please check your connection and try again.'
                    } else if (err.message.includes('Network Error')) {
                        errorMessage = 'Network error. Please check your internet connection.'
                    } else if (err.message.includes('429')) {
                        errorMessage = 'API rate limit exceeded. Please wait and try again.'
                    } else if (err.message.includes('404')) {
                        errorMessage = 'Chart data not available for this cryptocurrency.'
                    } else {
                        errorMessage = err.message
                    }
                }

                setError(errorMessage)
            } finally {
                setLoading(false)
            }
        }

        fetchChartData()
    }, [coinId, selectedRange])

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload
            return (
                <div className="bg-background border rounded-lg p-3 shadow-lg">
                    <p className="text-sm text-muted-foreground">{data.formattedDate}</p>
                    <p className="text-sm font-medium">
                        {formatCurrency(payload[0].value)}
                    </p>
                </div>
            )
        }
        return null
    }

    const handleRetry = () => {
        // Manually trigger refetch
        const fetchChartData = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await coingeckoApi.getCoinMarketChart(coinId, selectedRange)

                const formattedData: ChartDataPoint[] = data.prices.map(([timestamp, price]) => {
                    const date = new Date(timestamp)
                    return {
                        timestamp,
                        price,
                        date: date.toISOString(),
                        formattedDate: selectedRange === 1
                            ? date.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })
                            : date.toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                            })
                    }
                })

                setChartData(formattedData)
            } catch (err) {
                console.error('Error fetching chart data:', err)
                let errorMessage = 'Failed to fetch chart data'

                // Provide more specific error messages
                if (err instanceof Error) {
                    if (err.message.includes('timeout') || err.message.includes('UND_ERR_CONNECT_TIMEOUT')) {
                        errorMessage = 'Request timed out. Please check your connection and try again.'
                    } else if (err.message.includes('Network Error')) {
                        errorMessage = 'Network error. Please check your internet connection.'
                    } else if (err.message.includes('429')) {
                        errorMessage = 'API rate limit exceeded. Please wait and try again.'
                    } else if (err.message.includes('404')) {
                        errorMessage = 'Chart data not available for this cryptocurrency.'
                    } else {
                        errorMessage = err.message
                    }
                }

                setError(errorMessage)
            } finally {
                setLoading(false)
            }
        }

        fetchChartData()
    }

    if (error) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Price Chart</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-8">
                        <p className="text-muted-foreground mb-4">{error}</p>
                        <div className="space-x-2">
                            <Button onClick={handleRetry}>
                                Try Again
                            </Button>
                            <Button variant="outline" onClick={() => setSelectedRange(7)}>
                                Reset to 7 Days
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>Price Chart</CardTitle>
                    <div className="flex space-x-2">
                        {timeRanges.map((range) => (
                            <Button
                                key={range.days}
                                variant={selectedRange === range.days ? "default" : "outline"}
                                size="sm"
                                onClick={() => setSelectedRange(range.days)}
                                disabled={loading}
                            >
                                {range.label}
                            </Button>
                        ))}
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        <Skeleton className="h-[400px] w-full" />
                    </div>
                ) : (
                    <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                                <XAxis
                                    dataKey="formattedDate"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12 }}
                                    interval="preserveStartEnd"
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12 }}
                                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="price"
                                    stroke="hsl(var(--primary))"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, fill: "hsl(var(--primary))" }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}