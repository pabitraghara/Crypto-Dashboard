"use client";

import { useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";

const WATCHLIST_STORAGE_KEY = "crypto-watchlist";

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load watchlist from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (stored) {
        setWatchlist(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading watchlist:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save watchlist to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlist));
      } catch (error) {
        console.error("Error saving watchlist:", error);
      }
    }
  }, [watchlist, isLoaded]);

  const addToWatchlist = (coinId: string, coinName?: string) => {
    if (!watchlist.includes(coinId)) {
      setWatchlist((prev) => [...prev, coinId]);
      toast({
        title: "Added to Watchlist",
        description: `${coinName || coinId} has been added to your watchlist.`,
      });
    }
  };

  const removeFromWatchlist = (coinId: string, coinName?: string) => {
    setWatchlist((prev) => prev.filter((id) => id !== coinId));
    toast({
      title: "Removed from Watchlist",
      description: `${
        coinName || coinId
      } has been removed from your watchlist.`,
    });
  };

  const toggleWatchlist = (coinId: string, coinName?: string) => {
    if (watchlist.includes(coinId)) {
      removeFromWatchlist(coinId, coinName);
    } else {
      addToWatchlist(coinId, coinName);
    }
  };

  const isInWatchlist = (coinId: string) => {
    return watchlist.includes(coinId);
  };

  return {
    watchlist,
    isLoaded,
    addToWatchlist,
    removeFromWatchlist,
    toggleWatchlist,
    isInWatchlist,
  };
}
