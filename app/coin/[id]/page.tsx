"use client"

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Star, ExternalLink, TrendingUp, TrendingDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { PriceChart } from '@/components/price-chart'
import { useWatchlist } from '@/hooks/use-watchlist'
import { coingeckoApi, CoinDetail } from '@/lib/api'
import { formatCurrency, formatNumber, formatPercentage, cn } from '@/lib/utils'

export default function CoinDetailPage() {
    const params = useParams()
    const router = useRouter()
    const coinId = params.id as string

    const [coinDetail, setCoinDetail] = useState<CoinDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const { toggleWatchlist, isInWatchlist } = useWatchlist()

    useEffect(() => {
        const fetchCoinDetail = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await coingeckoApi.getCoinById(coinId)
                setCoinDetail(data)
            } catch (err) {
                console.error('Error fetching coin detail:', err)
                let errorMessage = 'Failed to fetch coin details'

                // Provide more specific error messages
                if (err instanceof Error) {
                    if (err.message.includes('timeout') || err.message.includes('UND_ERR_CONNECT_TIMEOUT')) {
                        errorMessage = 'Request timed out. Please check your connection and try again.'
                    } else if (err.message.includes('Network Error')) {
                        errorMessage = 'Network error. Please check your internet connection.'
                    } else if (err.message.includes('429')) {
                        errorMessage = 'API rate limit exceeded. Please wait and try again.'
                    } else if (err.message.includes('404')) {
                        errorMessage = 'Cryptocurrency not found. It may have been delisted or the ID is incorrect.'
                    } else {
                        errorMessage = err.message
                    }
                }

                setError(errorMessage)
            } finally {
                setLoading(false)
            }
        }

        if (coinId) {
            fetchCoinDetail()
        }
    }, [coinId])

    if (loading) {
        return (
            <div className="space-y-6">
                {/* Header skeleton */}
                <div className="flex items-center space-x-4">
                    <Skeleton className="h-10 w-10" />
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>

                {/* Stats skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-4 w-20" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-6 w-24" />
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Chart skeleton */}
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-32" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-[400px] w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (error || !coinDetail) {
        return (
            <div className="space-y-6">
                <div className="flex items-center space-x-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h1 className="text-2xl font-bold">Coin Not Found</h1>
                </div>

                <Card>
                    <CardContent className="py-8">
                        <div className="text-center">
                            <p className="text-muted-foreground mb-4">
                                {error || 'The requested cryptocurrency could not be found.'}
                            </p>
                            <div className="space-x-4">
                                <Button onClick={() => router.back()}>
                                    Go Back
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href="/">Browse Markets</Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const marketData = coinDetail.market_data
    const currentPrice = marketData.current_price.usd
    const priceChange24h = marketData.price_change_percentage_24h
    const priceChange7d = marketData.price_change_percentage_7d || 0

    const statsCards = [
        {
            title: 'Current Price',
            value: formatCurrency(currentPrice),
            change: priceChange24h,
            icon: priceChange24h >= 0 ? TrendingUp : TrendingDown,
        },
        {
            title: 'Market Cap',
            value: formatCurrency(marketData.market_cap.usd),
            subtitle: `Rank #${marketData.market_cap_rank}`,
        },
        {
            title: '24h Volume',
            value: formatCurrency(marketData.total_volume.usd),
        },
        {
            title: 'Circulating Supply',
            value: formatNumber(marketData.circulating_supply),
            subtitle: coinDetail.symbol.toUpperCase(),
        },
    ]

    const additionalStats = [
        {
            label: 'All-Time High',
            value: formatCurrency(marketData.ath.usd),
            change: marketData.ath_change_percentage.usd,
            date: new Date(marketData.ath_date.usd).toLocaleDateString(),
        },
        {
            label: 'All-Time Low',
            value: formatCurrency(marketData.atl.usd),
            change: marketData.atl_change_percentage.usd,
            date: new Date(marketData.atl_date.usd).toLocaleDateString(),
        },
        {
            label: 'Total Supply',
            value: marketData.total_supply ? formatNumber(marketData.total_supply) : 'N/A',
        },
        {
            label: 'Max Supply',
            value: marketData.max_supply ? formatNumber(marketData.max_supply) : 'N/A',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center space-x-3">
                        <Image
                            src={coinDetail.image.large}
                            alt={coinDetail.name}
                            width={48}
                            height={48}
                            className="rounded-full"
                        />
                        <div>
                            <h1 className="text-3xl font-bold">{coinDetail.name}</h1>
                            <p className="text-muted-foreground uppercase">
                                {coinDetail.symbol}
                            </p>
                        </div>
                    </div>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleWatchlist(coinDetail.id, coinDetail.name)}
                    className="flex items-center space-x-2"
                >
                    <Star
                        className={cn(
                            "h-4 w-4",
                            isInWatchlist(coinDetail.id)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-muted-foreground"
                        )}
                    />
                    <span className='hidden sm:block'>
                        {isInWatchlist(coinDetail.id) ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    </span>
                </Button>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((stat, index) => (
                    <Card key={index}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="flex items-center space-x-2">
                                <span className="text-2xl font-bold">{stat.value}</span>
                                {stat.icon && (
                                    <stat.icon
                                        className={cn(
                                            "h-5 w-5",
                                            (stat.change || 0) >= 0 ? "text-green-600" : "text-red-600"
                                        )}
                                    />
                                )}
                            </div>
                            {stat.change !== undefined && (
                                <p
                                    className={cn(
                                        "text-sm font-medium",
                                        stat.change >= 0 ? "text-green-600" : "text-red-600"
                                    )}
                                >
                                    {stat.change >= 0 ? '+' : ''}
                                    {formatPercentage(stat.change)} (24h)
                                </p>
                            )}
                            {stat.subtitle && (
                                <p className="text-sm text-muted-foreground">{stat.subtitle}</p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Price Chart */}
            <PriceChart coinId={coinDetail.id} />

            {/* Additional Statistics */}
            <Card>
                <CardHeader>
                    <CardTitle>Additional Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {additionalStats.map((stat, index) => (
                            <div key={index} className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">
                                    {stat.label}
                                </p>
                                <div className="flex items-center space-x-2">
                                    <span className="text-lg font-semibold">{stat.value}</span>
                                    {stat.change !== undefined && (
                                        <span
                                            className={cn(
                                                "text-sm font-medium",
                                                stat.change >= 0 ? "text-green-600" : "text-red-600"
                                            )}
                                        >
                                            ({stat.change >= 0 ? '+' : ''}{formatPercentage(stat.change)})
                                        </span>
                                    )}
                                </div>
                                {stat.date && (
                                    <p className="text-xs text-muted-foreground">{stat.date}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Description */}
            {coinDetail.description?.en && (
                <Card>
                    <CardHeader>
                        <CardTitle>About {coinDetail.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div
                            className="prose prose-sm max-w-none text-muted-foreground"
                            dangerouslySetInnerHTML={{
                                __html: coinDetail.description.en.split('. ')[0] + '.'
                            }}
                        />
                    </CardContent>
                </Card>
            )}

            {/* Links */}
            {(coinDetail.links.homepage[0] || coinDetail.links.twitter_screen_name) && (
                <Card>
                    <CardHeader>
                        <CardTitle>Links</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {coinDetail.links.homepage[0] && (
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={coinDetail.links.homepage[0]}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center space-x-2"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                        <span>Website</span>
                                    </a>
                                </Button>
                            )}
                            {coinDetail.links.twitter_screen_name && (
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={`https://twitter.com/${coinDetail.links.twitter_screen_name}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center space-x-2"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                        <span>Twitter</span>
                                    </a>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}