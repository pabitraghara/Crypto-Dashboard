"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { TrendingUp, Star, Home } from 'lucide-react'

const navigation = [
    {
        name: 'Markets',
        href: '/',
        icon: Home,
    },
    {
        name: 'Watchlist',
        href: '/watchlist',
        icon: Star,
    },
]

export function Navigation() {
    const pathname = usePathname()

    return (
        <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center space-x-8">
                        <Link href="/" className="flex items-center space-x-2">
                            <TrendingUp className="h-6 w-6 text-primary" />
                            <span className="text-xl font-bold">Crypto Dashboard</span>
                        </Link>

                        <div className="hidden md:flex space-x-6">
                            {navigation.map((item) => {
                                const Icon = item.icon
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                            pathname === item.href
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                        <span>{item.name}</span>
                                    </Link>
                                )
                            })}
                        </div>
                    </div>

                    {/* Mobile navigation */}
                    <div className="md:hidden flex space-x-4">
                        {navigation.map((item) => {
                            const Icon = item.icon
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        "p-2 rounded-md transition-colors",
                                        pathname === item.href
                                            ? "bg-primary text-primary-foreground"
                                            : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </div>
        </nav>
    )
}