"use client"

import { useState, useEffect } from 'react'
import { MarketsTable } from '@/components/markets-table'
import { coingeckoApi, Coin } from '@/lib/api'

export default function HomePage() {
    const [coins, setCoins] = useState<Coin[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchCoins = async () => {
            try {
                setLoading(true)
                setError(null)

                // Fetch multiple pages to get more coins (up to 1000 coins)
                const allCoins: Coin[] = []
                const maxPages = 4 // This will get 1000 coins (250 per page)

                for (let page = 1; page <= maxPages; page++) {
                    try {
                        const data = await coingeckoApi.getCoinsMarkets(page, 1000)
                        if (data.length === 0) break // No more coins available
                        allCoins.push(...data)

                        // Add small delay between requests to avoid rate limiting
                        if (page < maxPages) {
                            await new Promise(resolve => setTimeout(resolve, 1000))
                        }
                    } catch (pageError) {
                        console.warn(`Failed to fetch page ${page}:`, pageError)
                        break // Stop if a page fails
                    }
                }
                setCoins(allCoins)
            } catch (err) {
                console.error('Error fetching coins:', err)
                let errorMessage = 'Failed to fetch cryptocurrency data'
                setError(errorMessage)
            } finally {
                setLoading(false)
            }
        }

        fetchCoins()

        // Refresh data every 60 seconds
        const interval = setInterval(fetchCoins, 60000)

        return () => clearInterval(interval)
    }, [])

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Cryptocurrency Markets</h1>
                    <p className="text-muted-foreground">
                        Track prices, market caps, and trading volumes of top cryptocurrencies
                    </p>
                </div>
            </div>

            <MarketsTable coins={coins} loading={loading} error={error} />
        </div>
    )
}