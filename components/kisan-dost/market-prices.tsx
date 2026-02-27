"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, Search, MapPin, RefreshCw, Filter } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface MarketPrice {
  crop: string
  cropHi: string
  price: number
  change: number
  unit: string
  market: string
  category: "grain" | "vegetable" | "fruit" | "oilseed"
}

const marketPrices: MarketPrice[] = [
  { crop: "Wheat", cropHi: "Gehun", price: 2450, change: 120, unit: "Quintal", market: "Nashik", category: "grain" },
  { crop: "Rice (Basmati)", cropHi: "Chawal", price: 4200, change: 80, unit: "Quintal", market: "Nashik", category: "grain" },
  { crop: "Rice (Common)", cropHi: "Chawal", price: 3200, change: -50, unit: "Quintal", market: "Nashik", category: "grain" },
  { crop: "Maize", cropHi: "Makka", price: 1850, change: 45, unit: "Quintal", market: "Nashik", category: "grain" },
  { crop: "Onion", cropHi: "Pyaz", price: 1800, change: 200, unit: "Quintal", market: "Nashik", category: "vegetable" },
  { crop: "Tomato", cropHi: "Tamatar", price: 2500, change: -150, unit: "Quintal", market: "Nashik", category: "vegetable" },
  { crop: "Potato", cropHi: "Aloo", price: 1200, change: 50, unit: "Quintal", market: "Nashik", category: "vegetable" },
  { crop: "Cabbage", cropHi: "Patta Gobhi", price: 800, change: -100, unit: "Quintal", market: "Nashik", category: "vegetable" },
  { crop: "Cauliflower", cropHi: "Phool Gobhi", price: 1500, change: 75, unit: "Quintal", market: "Nashik", category: "vegetable" },
  { crop: "Green Chilli", cropHi: "Hari Mirch", price: 3500, change: 300, unit: "Quintal", market: "Nashik", category: "vegetable" },
  { crop: "Apple", cropHi: "Seb", price: 8000, change: -200, unit: "Quintal", market: "Nashik", category: "fruit" },
  { crop: "Banana", cropHi: "Kela", price: 2800, change: 100, unit: "Quintal", market: "Nashik", category: "fruit" },
  { crop: "Grapes", cropHi: "Angoor", price: 6500, change: 350, unit: "Quintal", market: "Nashik", category: "fruit" },
  { crop: "Groundnut", cropHi: "Moongfali", price: 5200, change: 150, unit: "Quintal", market: "Nashik", category: "oilseed" },
  { crop: "Soybean", cropHi: "Soyabean", price: 4800, change: -80, unit: "Quintal", market: "Nashik", category: "oilseed" },
  { crop: "Mustard", cropHi: "Sarson", price: 5500, change: 200, unit: "Quintal", market: "Nashik", category: "oilseed" },
]

const markets = ["Nashik", "Pune", "Mumbai", "Nagpur", "Aurangabad"]

export function MarketPrices() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMarket, setSelectedMarket] = useState("Nashik")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const filteredPrices = marketPrices.filter(item => {
    const matchesSearch = item.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.cropHi.includes(searchQuery)
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const gainers = [...marketPrices].filter(p => p.change > 0).sort((a, b) => b.change - a.change).slice(0, 5)
  const losers = [...marketPrices].filter(p => p.change < 0).sort((a, b) => a.change - b.change).slice(0, 5)

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-4 py-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">Mandi Prices</h1>
              <p className="text-sm text-primary-foreground/80">Today&apos;s market rates</p>
            </div>
            <Button variant="ghost" size="icon" className="text-primary-foreground">
              <RefreshCw className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="px-4 py-4">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Location Selector */}
          <Card className="border-0 shadow-sm">
            <CardContent className="py-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-primary" />
                <Select value={selectedMarket} onValueChange={setSelectedMarket}>
                  <SelectTrigger className="border-0 bg-transparent p-0 h-auto focus:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {markets.map((market) => (
                      <SelectItem key={market} value={market}>
                        {market} Mandi
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Search and Filter */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search crops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-auto">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="grain">Grains</SelectItem>
                <SelectItem value="vegetable">Vegetables</SelectItem>
                <SelectItem value="fruit">Fruits</SelectItem>
                <SelectItem value="oilseed">Oilseeds</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabs for different views */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="all">All Prices</TabsTrigger>
              <TabsTrigger value="gainers">Top Gainers</TabsTrigger>
              <TabsTrigger value="losers">Top Losers</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4 space-y-2">
              {filteredPrices.map((item, index) => (
                <PriceCard key={index} item={item} />
              ))}
              {filteredPrices.length === 0 && (
                <Card className="border-0">
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No crops found matching your search
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="gainers" className="mt-4 space-y-2">
              <div className="mb-3">
                <Badge className="bg-primary text-primary-foreground">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Price Increase
                </Badge>
              </div>
              {gainers.map((item, index) => (
                <PriceCard key={index} item={item} />
              ))}
            </TabsContent>

            <TabsContent value="losers" className="mt-4 space-y-2">
              <div className="mb-3">
                <Badge variant="destructive">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  Price Decrease
                </Badge>
              </div>
              {losers.map((item, index) => (
                <PriceCard key={index} item={item} />
              ))}
            </TabsContent>
          </Tabs>

          {/* Disclaimer */}
          <Card className="bg-accent border-0">
            <CardContent className="py-3">
              <p className="text-xs text-muted-foreground">
                Prices are indicative and may vary. Last updated: Today, 10:30 AM. 
                For exact rates, contact your local mandi.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function PriceCard({ item }: { item: MarketPrice }) {
  const isPositive = item.change >= 0

  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-medium">{item.crop}</h3>
              <span className="text-sm text-muted-foreground">({item.cropHi})</span>
            </div>
            <p className="text-xs text-muted-foreground">Per {item.unit}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-lg">Rs. {item.price.toLocaleString()}</p>
            <div className={cn(
              "flex items-center justify-end gap-1 text-sm",
              isPositive ? "text-primary" : "text-destructive"
            )}>
              {isPositive ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{isPositive ? "+" : ""}{item.change}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
