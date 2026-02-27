"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, Search, MapPin, RefreshCw, Filter } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface MarketPrice {
  crop: string
  cropTe: string
  price: number
  change: number
  unit: string
  market: string
  category: "grain" | "vegetable" | "fruit" | "oilseed"
}

const marketPrices: MarketPrice[] = [
  { crop: "Wheat", cropTe: "గోధుమ", price: 2450, change: 120, unit: "క్వింటాల్", market: "Vijayawada", category: "grain" },
  { crop: "Rice (Basmati)", cropTe: "బాస్మతి బియ్యం", price: 4200, change: 80, unit: "క్వింటాల్", market: "Vijayawada", category: "grain" },
  { crop: "Rice (Common)", cropTe: "బియ్యం", price: 3200, change: -50, unit: "క్వింటాల్", market: "Vijayawada", category: "grain" },
  { crop: "Maize", cropTe: "మొక్కజొన్న", price: 1850, change: 45, unit: "క్వింటాల్", market: "Vijayawada", category: "grain" },
  { crop: "Onion", cropTe: "ఉల్లిపాయ", price: 1800, change: 200, unit: "క్వింటాల్", market: "Vijayawada", category: "vegetable" },
  { crop: "Tomato", cropTe: "టమాటో", price: 2500, change: -150, unit: "క్వింటాల్", market: "Vijayawada", category: "vegetable" },
  { crop: "Potato", cropTe: "బంగాళాదుంప", price: 1200, change: 50, unit: "క్వింటాల్", market: "Vijayawada", category: "vegetable" },
  { crop: "Cabbage", cropTe: "క్యాబేజీ", price: 800, change: -100, unit: "క్వింటాల్", market: "Vijayawada", category: "vegetable" },
  { crop: "Cauliflower", cropTe: "కాలీఫ్లవర్", price: 1500, change: 75, unit: "క్వింటాల్", market: "Vijayawada", category: "vegetable" },
  { crop: "Green Chilli", cropTe: "పచ్చి మిర్చి", price: 3500, change: 300, unit: "క్వింటాల్", market: "Vijayawada", category: "vegetable" },
  { crop: "Apple", cropTe: "ఆపిల్", price: 8000, change: -200, unit: "క్వింటాల్", market: "Vijayawada", category: "fruit" },
  { crop: "Banana", cropTe: "అరటిపండు", price: 2800, change: 100, unit: "క్వింటాల్", market: "Vijayawada", category: "fruit" },
  { crop: "Grapes", cropTe: "ద్రాక్ష", price: 6500, change: 350, unit: "క్వింటాల్", market: "Vijayawada", category: "fruit" },
  { crop: "Groundnut", cropTe: "వేరుశెనగ", price: 5200, change: 150, unit: "క్వింటాల్", market: "Vijayawada", category: "oilseed" },
  { crop: "Soybean", cropTe: "సోయాబీన్", price: 4800, change: -80, unit: "క్వింటాల్", market: "Vijayawada", category: "oilseed" },
  { crop: "Mustard", cropTe: "ఆవాలు", price: 5500, change: 200, unit: "క్వింటాల్", market: "Vijayawada", category: "oilseed" },
]

const markets = ["Vijayawada", "Guntur", "Tirupati", "Visakhapatnam", "Kakinada"]

export function MarketPrices() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMarket, setSelectedMarket] = useState("Vijayawada")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const filteredPrices = marketPrices.filter(item => {
    const matchesSearch = item.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.cropTe.includes(searchQuery)
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const gainers = [...marketPrices].filter(p => p.change > 0).sort((a, b) => b.change - a.change).slice(0, 5)
  const losers = [...marketPrices].filter(p => p.change < 0).sort((a, b) => a.change - b.change).slice(0, 5)

  return (
    <div className="flex flex-col -mx-4 -mt-4">
      {/* Header */}
      <header className="bg-emerald-500 text-white px-4 py-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">మార్కెట్ ధరలు</h1>
              <p className="text-sm text-white/80">ఈరోజు మార్కెట్ రేట్లు</p>
            </div>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
              <RefreshCw className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="px-4 py-4 bg-gray-50">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Location Selector */}
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="py-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-emerald-600" />
                <Select value={selectedMarket} onValueChange={setSelectedMarket}>
                  <SelectTrigger className="border-0 bg-transparent p-0 h-auto focus:ring-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {markets.map((market) => (
                      <SelectItem key={market} value={market}>
                        {market} మండి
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
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="పంటలు శోధించండి..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white border-gray-200"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-auto bg-white border-gray-200">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">అన్ని</SelectItem>
                <SelectItem value="grain">ధాన్యాలు</SelectItem>
                <SelectItem value="vegetable">కూరగాయలు</SelectItem>
                <SelectItem value="fruit">పండ్లు</SelectItem>
                <SelectItem value="oilseed">నూనె గింజలు</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabs for different views */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full grid grid-cols-3 bg-white">
              <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">అన్ని ధరలు</TabsTrigger>
              <TabsTrigger value="gainers" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">పెరిగినవి</TabsTrigger>
              <TabsTrigger value="losers" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">తగ్గినవి</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4 space-y-2">
              {filteredPrices.map((item, index) => (
                <PriceCard key={index} item={item} />
              ))}
              {filteredPrices.length === 0 && (
                <Card className="border-gray-200 bg-white">
                  <CardContent className="py-8 text-center text-gray-500">
                    మీ శోధనకు సరిపోలే పంటలు కనుగొనబడలేదు
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="gainers" className="mt-4 space-y-2">
              <div className="mb-3">
                <Badge className="bg-emerald-500 text-white">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  ధర పెరుగుదల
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
                  ధర తగ్గుదల
                </Badge>
              </div>
              {losers.map((item, index) => (
                <PriceCard key={index} item={item} />
              ))}
            </TabsContent>
          </Tabs>

          {/* Disclaimer */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="py-3">
              <p className="text-xs text-amber-700">
                ధరలు సూచన మాత్రమే మరియు మారవచ్చు. చివరిగా అప్‌డేట్: ఈరోజు, 10:30 AM. 
                ఖచ్చితమైన రేట్లు కోసం, మీ స్థానిక మండిని సంప్రదించండి.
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
    <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-800">{item.cropTe}</h3>
              <span className="text-sm text-gray-500">({item.crop})</span>
            </div>
            <p className="text-xs text-gray-500">ప్రతి {item.unit}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-lg text-gray-800">Rs. {item.price.toLocaleString()}</p>
            <div className={cn(
              "flex items-center justify-end gap-1 text-sm",
              isPositive ? "text-emerald-600" : "text-red-500"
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
