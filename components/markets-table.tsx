"use client"

import { useState, useMemo, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Star, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useWatchlist } from '@/hooks/use-watchlist'
import { formatCurrency, formatNumber, formatPercentage, debounce } from '@/lib/utils'
import { Coin } from '@/lib/api'
import { cn } from '@/lib/utils'

import { useRouter } from 'next/navigation'

interface MarketsTableProps {
    coins: Coin[]
    loading: boolean
    error: string | null
}

type SortField = 'market_cap_rank' | 'current_price' | 'price_change_percentage_24h' | 'market_cap' | 'total_volume'
type SortDirection = 'asc' | 'desc'

const ITEMS_PER_PAGE = 50

export function MarketsTable({ coins, loading, error }: MarketsTableProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [sortField, setSortField] = useState<SortField>('market_cap_rank')
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
    const [currentPage, setCurrentPage] = useState(1)
    const [priceFilter, setPriceFilter] = useState<string>('all')
    const [changeFilter, setChangeFilter] = useState<string>('all')

    const { toggleWatchlist, isInWatchlist } = useWatchlist()

    // Debounced search function
    const debouncedSearch = useCallback(
        debounce((term: string) => {
            setCurrentPage(1) // Reset to first page when searching
        }, 300),
        []
    )

    const handleSearchChange = (value: string) => {
        setSearchTerm(value)
        debouncedSearch(value)
    }

    // Filter and sort coins
    const filteredAndSortedCoins = useMemo(() => {
        if (!coins) return []

        let filtered = coins.filter(coin =>
            coin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
        )

        // Apply price filter
        if (priceFilter !== 'all') {
            const [min, max] = priceFilter.split('-').map(Number)
            filtered = filtered.filter(coin => {
                if (max) {
                    return coin.current_price >= min && coin.current_price <= max
                }
                return coin.current_price >= min
            })
        }

        // Apply change filter
        if (changeFilter !== 'all') {
            if (changeFilter === 'positive') {
                filtered = filtered.filter(coin => coin.price_change_percentage_24h > 0)
            } else if (changeFilter === 'negative') {
                filtered = filtered.filter(coin => coin.price_change_percentage_24h < 0)
            }
        }

        // Sort coins
        filtered.sort((a, b) => {
            let aValue = a[sortField]
            let bValue = b[sortField]

            // Handle null/undefined values
            if (aValue == null) aValue = 0
            if (bValue == null) bValue = 0

            if (sortDirection === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
            }
        })

        return filtered
    }, [coins, searchTerm, sortField, sortDirection, priceFilter, changeFilter])

    // Router for navigating to individual coin pages
    const router = useRouter()

    // Pagination
    const totalPages = Math.ceil(filteredAndSortedCoins.length / ITEMS_PER_PAGE)
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    const paginatedCoins = filteredAndSortedCoins.slice(startIndex, startIndex + ITEMS_PER_PAGE)

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
        } else {
            setSortField(field)
            setSortDirection('asc')
        }
    }

    const SortButton = ({ field, children }: { field: SortField, children: React.ReactNode }) => (
        <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 font-medium"
            onClick={() => handleSort(field)}
        >
            {children}
            {sortField === field ? (
                sortDirection === 'asc' ? (
                    <ChevronUp className="ml-1 h-3 w-3" />
                ) : (
                    <ChevronDown className="ml-1 h-3 w-3" />
                )
            ) : (
                <ArrowUpDown className="ml-1 h-3 w-3" />
            )}
        </Button>
    )

    if (error) {
        return (
            <Card>
                <CardContent className="py-8">
                    <div className="text-center">
                        <p className="text-muted-foreground">Error loading market data: {error}</p>
                        <Button
                            onClick={() => window.location.reload()}
                            className="mt-4"
                        >
                            Try Again
                        </Button>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-4">
            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Cryptocurrency Markets</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Search cryptocurrencies..."
                                value={searchTerm}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className="w-full"
                            />
                        </div>

                        <Select value={priceFilter} onValueChange={setPriceFilter}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Filter by price" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Prices</SelectItem>
                                <SelectItem value="0-1">$0 - $1</SelectItem>
                                <SelectItem value="1-10">$1 - $10</SelectItem>
                                <SelectItem value="10-100">$10 - $100</SelectItem>
                                <SelectItem value="100-1000">$100 - $1,000</SelectItem>
                                <SelectItem value="1000">$1,000+</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={changeFilter} onValueChange={setChangeFilter}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Filter by change" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Changes</SelectItem>
                                <SelectItem value="positive">Positive 24h</SelectItem>
                                <SelectItem value="negative">Negative 24h</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Results summary */}
            {!loading && (
                <div className="text-sm text-muted-foreground">
                    Showing {paginatedCoins.length} of {filteredAndSortedCoins.length} cryptocurrencies
                </div>
            )}

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-16"></TableHead>
                                    <TableHead className="w-16">
                                        <SortButton field="market_cap_rank">#</SortButton>
                                    </TableHead>
                                    <TableHead>Coin</TableHead>
                                    <TableHead className="text-right">
                                        <SortButton field="current_price">Price</SortButton>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <SortButton field="price_change_percentage_24h">24h %</SortButton>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <SortButton field="market_cap">Market Cap</SortButton>
                                    </TableHead>
                                    <TableHead className="text-right">
                                        <SortButton field="total_volume">Volume (24h)</SortButton>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    // Loading skeletons
                                    Array.from({ length: 10 }).map((_, index) => (
                                        <TableRow onClick={() => router.push(`/coin/${coins[index]?.id}`)}
                                            key={index}>
                                            <TableCell><Skeleton className="h-6 w-6" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-3">
                                                    <Skeleton className="h-8 w-8 rounded-full" />
                                                    <div className="space-y-1">
                                                        <Skeleton className="h-4 w-24" />
                                                        <Skeleton className="h-3 w-16" />
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-4 w-20 ml-auto" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-4 w-24 ml-auto" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-4 w-24 ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : paginatedCoins.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8">
                                            <div className="text-muted-foreground">
                                                {searchTerm || priceFilter !== 'all' || changeFilter !== 'all'
                                                    ? 'No cryptocurrencies match your filters.'
                                                    : 'No data available.'
                                                }
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedCoins.map((coin) => (
                                        <TableRow key={coin.id} className="cursor-pointer hover:bg-muted/50">
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6"
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        e.stopPropagation()
                                                        toggleWatchlist(coin.id, coin.name)
                                                    }}
                                                >
                                                    <Star
                                                        className={cn(
                                                            "h-4 w-4",
                                                            isInWatchlist(coin.id)
                                                                ? "fill-yellow-400 text-yellow-400"
                                                                : "text-muted-foreground"
                                                        )}
                                                    />
                                                </Button>
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {coin.market_cap_rank || 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                <Link href={`/coin/${coin.id}`}>
                                                    <div className="flex items-center space-x-3">
                                                        <Image
                                                            src={coin.image}
                                                            alt={coin.name}
                                                            width={32}
                                                            height={32}
                                                            className="rounded-full"
                                                        />
                                                        <div>
                                                            <div className="font-medium">{coin.name}</div>
                                                            <div className="text-sm text-muted-foreground uppercase">
                                                                {coin.symbol}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                {formatCurrency(coin.current_price)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span
                                                    className={cn(
                                                        "font-medium",
                                                        coin.price_change_percentage_24h >= 0
                                                            ? "text-green-600"
                                                            : "text-red-600"
                                                    )}
                                                >
                                                    {coin.price_change_percentage_24h >= 0 ? '+' : ''}
                                                    {formatPercentage(coin.price_change_percentage_24h)}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                {formatCurrency(coin.market_cap)}
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                {formatCurrency(coin.total_volume)}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Pagination */}
            {!loading && totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}