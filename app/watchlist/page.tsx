"use client"

import { useState, useEffect } from 'react'
import { MarketsTable } from '@/components/markets-table'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Star, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { useWatchlist } from '@/hooks/use-watchlist'
import { coingeckoApi, Coin } from '@/lib/api'

export default function WatchlistPage() {
    const [watchlistCoins, setWatchlistCoins] = useState<Coin[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const { watchlist, isLoaded } = useWatchlist()

    useEffect(() => {
        const fetchWatchlistCoins = async () => {
            if (!isLoaded || watchlist.length === 0) {
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                setError(null)

                // Fetch all coins from markets to get the ones in our watchlist
                const allCoins = await coingeckoApi.getCoinsMarkets(1, 250)
                const filteredCoins = allCoins.filter(coin => watchlist.includes(coin.id))

                setWatchlistCoins(filteredCoins)
            } catch (err) {
                console.error('Error fetching watchlist coins:', err)
                let errorMessage = 'Failed to fetch watchlist data'

                // Provide more specific error messages
                if (err instanceof Error) {
                    if (err.message.includes('timeout') || err.message.includes('UND_ERR_CONNECT_TIMEOUT')) {
                        errorMessage = 'Request timed out. Please check your connection and try again.'
                    } else if (err.message.includes('Network Error')) {
                        errorMessage = 'Network error. Please check your internet connection.'
                    } else if (err.message.includes('429')) {
                        errorMessage = 'API rate limit exceeded. Please wait and try again.'
                    } else {
                        errorMessage = err.message
                    }
                }

                setError(errorMessage)
            } finally {
                setLoading(false)
            }
        }

        fetchWatchlistCoins()

        // Refresh watchlist data every 60 seconds
        const interval = setInterval(fetchWatchlistCoins, 60000)

        return () => clearInterval(interval)
    }, [watchlist, isLoaded])

    // Show loading while localStorage is being loaded
    if (!isLoaded) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">My Watchlist</h1>
                        <p className="text-muted-foreground">
                            Track your favorite cryptocurrencies
                        </p>
                    </div>
                </div>
                <MarketsTable coins={[]} loading={true} error={null} />
            </div>
        )
    }

    // Show empty state if no coins in watchlist
    if (watchlist.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">My Watchlist</h1>
                        <p className="text-muted-foreground">
                            Track your favorite cryptocurrencies
                        </p>
                    </div>
                </div>

                <Card>
                    <CardContent className="py-16">
                        <div className="text-center space-y-6">
                            <div className="flex justify-center">
                                <div className="bg-muted rounded-full p-6">
                                    <Star className="h-12 w-12 text-muted-foreground" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-semibold">Your watchlist is empty</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto">
                                    Start building your watchlist by adding your favorite cryptocurrencies from the markets page.
                                </p>
                            </div>
                            <Button asChild>
                                <Link href="/" className="inline-flex items-center space-x-2">
                                    <TrendingUp className="h-4 w-4" />
                                    <span>Browse Markets</span>
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Watchlist</h1>
                    <p className="text-muted-foreground">
                        {watchlist.length} {watchlist.length === 1 ? 'cryptocurrency' : 'cryptocurrencies'} in your watchlist
                    </p>
                </div>
            </div>

            <MarketsTable coins={watchlistCoins} loading={loading} error={error} />
        </div>
    )
}