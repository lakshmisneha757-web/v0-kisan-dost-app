"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Search, MapPin, RefreshCw, Filter, Bell, BellOff, Loader2, Navigation } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Language } from "@/lib/auth-context"

interface MarketPricesProps {
  language: Language
}

interface MandiInfo {
  name: string
  district: string
  state: string
}

interface MarketPrice {
  commodity: string
  commodityTe: string
  commodityHi: string
  variety: string
  market: string
  state: string
  district: string
  minPrice: number
  maxPrice: number
  modalPrice: number
  date: string
  category: "grain" | "vegetable" | "fruit" | "oilseed" | "spice"
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        title: "మార్కెట్ ధరలు",
        subtitle: "ఈరోజు మండి రేట్లు",
        search: "పంటలు శోధించండి...",
        all: "అన్ని",
        grains: "ధాన్యాలు",
        vegetables: "కూరగాయలు",
        fruits: "పండ్లు",
        oilseeds: "నూనె గింజలు",
        spices: "సుగంధ ద్రవ్యాలు",
        allPrices: "అన్ని ధరలు",
        highest: "అధిక ధరలు",
        lowest: "తక్కువ ధరలు",
        minPrice: "కనిష్ట ధర",
        maxPrice: "గరిష్ట ధర",
        modalPrice: "మోడల్ ధర",
        noResults: "మీ శోధనకు సరిపోలే పంటలు కనుగొనబడలేదు",
        disclaimer: "ధరలు సూచన మాత్రమే. ఖచ్చితమైన రేట్లు కోసం మీ స్థానిక మండిని సంప్రదించండి.",
        perQuintal: "ప్రతి క్వింటాల్",
        mandi: "మండి",
        enableNotifications: "ధర హెచ్చరికలు ప్రారంభించండి",
        notificationsOn: "హెచ్చరికలు ప్రారంభించబడ్డాయి",
        loading: "లోడ్ అవుతోంది...",
        selectMandi: "మండి ఎంచుకోండి",
        nearbyMandis: "సమీపంలోని మండీలు",
        allMandis: "అన్ని మండీలు",
        lastUpdated: "చివరిగా నవీకరించబడింది",
        refresh: "రిఫ్రెష్",
        variety: "రకం",
      }
    case "hindi":
      return {
        title: "मंडी भाव",
        subtitle: "आज के मंडी रेट",
        search: "फसल खोजें...",
        all: "सभी",
        grains: "अनाज",
        vegetables: "सब्जियां",
        fruits: "फल",
        oilseeds: "तिलहन",
        spices: "मसाले",
        allPrices: "सभी भाव",
        highest: "उच्चतम भाव",
        lowest: "न्यूनतम भाव",
        minPrice: "न्यूनतम",
        maxPrice: "अधिकतम",
        modalPrice: "मॉडल भाव",
        noResults: "कोई फसल नहीं मिली",
        disclaimer: "भाव सूचनात्मक हैं। सटीक रेट के लिए अपनी स्थानीय मंडी से संपर्क करें।",
        perQuintal: "प्रति क्विंटल",
        mandi: "मंडी",
        enableNotifications: "मूल्य अलर्ट चालू करें",
        notificationsOn: "अलर्ट चालू हैं",
        loading: "लोड हो रहा है...",
        selectMandi: "मंडी चुनें",
        nearbyMandis: "आस-पास की मंडियां",
        allMandis: "सभी मंडियां",
        lastUpdated: "अंतिम अपडेट",
        refresh: "रिफ्रेश",
        variety: "किस्म",
      }
    default:
      return {
        title: "Market Prices",
        subtitle: "Today's Mandi Rates",
        search: "Search crops...",
        all: "All",
        grains: "Grains",
        vegetables: "Vegetables",
        fruits: "Fruits",
        oilseeds: "Oilseeds",
        spices: "Spices",
        allPrices: "All Prices",
        highest: "Highest",
        lowest: "Lowest",
        minPrice: "Min Price",
        maxPrice: "Max Price",
        modalPrice: "Modal Price",
        noResults: "No crops found matching your search",
        disclaimer: "Prices are indicative. Contact your local mandi for exact rates.",
        perQuintal: "per quintal",
        mandi: "Mandi",
        enableNotifications: "Enable Price Alerts",
        notificationsOn: "Alerts Enabled",
        loading: "Loading...",
        selectMandi: "Select Mandi",
        nearbyMandis: "Nearby Mandis",
        allMandis: "All Mandis",
        lastUpdated: "Last Updated",
        refresh: "Refresh",
        variety: "Variety",
      }
  }
}

export function MarketPrices({ language }: MarketPricesProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMarket, setSelectedMarket] = useState("Vijayawada")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [prices, setPrices] = useState<MarketPrice[]>([])
  const [mandis, setMandis] = useState<MandiInfo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<string>("")
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  
  const texts = getTexts(language)

  // Fetch market prices
  const fetchPrices = async (market: string) => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/market?market=${encodeURIComponent(market)}`)
      const data = await res.json()
      if (data.success) {
        setPrices(data.prices)
        setMandis(data.mandis)
        setLastUpdated(new Date(data.lastUpdated).toLocaleTimeString())
      }
    } catch {
      // Handle error silently
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPrices(selectedMarket)
  }, [selectedMarket])

  // Filter prices
  const filteredPrices = prices.filter(item => {
    const cropName = language === "telugu" ? item.commodityTe : language === "hindi" ? item.commodityHi : item.commodity
    const matchesSearch = item.commodity.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          cropName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Sort for highest and lowest
  const sortedByHighest = [...filteredPrices].sort((a, b) => b.modalPrice - a.modalPrice)
  const sortedByLowest = [...filteredPrices].sort((a, b) => a.modalPrice - b.modalPrice)

  const getCropName = (item: MarketPrice) => {
    return language === "telugu" ? item.commodityTe : language === "hindi" ? item.commodityHi : item.commodity
  }

  const handleNotificationToggle = async () => {
    if (!notificationsEnabled && "Notification" in window) {
      const permission = await Notification.requestPermission()
      if (permission === "granted") {
        setNotificationsEnabled(true)
        new Notification("Price Alerts Enabled", {
          body: language === "telugu" 
            ? "మీరు ధర హెచ్చరికలను అందుకుంటారు" 
            : language === "hindi"
            ? "आपको मूल्य अलर्ट प्राप्त होंगे"
            : "You will receive price alerts",
          icon: "/icon.png"
        })
      }
    } else {
      setNotificationsEnabled(false)
    }
  }

  // Group mandis by state
  const mandisByState = mandis.reduce((acc, mandi) => {
    if (!acc[mandi.state]) acc[mandi.state] = []
    acc[mandi.state].push(mandi)
    return acc
  }, {} as Record<string, MandiInfo[]>)

  return (
    <div className="flex flex-col -mx-4 -mt-4">
      {/* Header */}
      <header className="bg-emerald-500 text-white px-4 py-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">{texts.title}</h1>
              <p className="text-sm text-white/80">{texts.subtitle}</p>
            </div>
            <div className="flex gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className={cn(
                  "text-white hover:bg-white/20",
                  notificationsEnabled && "bg-white/20"
                )}
                onClick={handleNotificationToggle}
              >
                {notificationsEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20"
                onClick={() => fetchPrices(selectedMarket)}
                disabled={isLoading}
              >
                <RefreshCw className={cn("w-5 h-5", isLoading && "animate-spin")} />
              </Button>
            </div>
          </div>
          
          {/* Last updated info */}
          {lastUpdated && (
            <p className="text-xs text-white/60 mt-2">
              {texts.lastUpdated}: {lastUpdated}
            </p>
          )}
        </div>
      </header>

      <div className="px-4 py-4 bg-gray-50">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Location Selector with grouped mandis */}
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="py-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <Select value={selectedMarket} onValueChange={setSelectedMarket}>
                  <SelectTrigger className="border-0 bg-transparent p-0 h-auto focus:ring-0">
                    <SelectValue placeholder={texts.selectMandi} />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {Object.entries(mandisByState).map(([state, statesMandis]) => (
                      <div key={state}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 bg-gray-50">
                          {state}
                        </div>
                        {statesMandis.map((mandi) => (
                          <SelectItem key={mandi.name} value={mandi.name}>
                            <div className="flex items-center gap-2">
                              <Navigation className="w-3 h-3 text-gray-400" />
                              <span>{mandi.name}</span>
                              <span className="text-xs text-gray-400">({mandi.district})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </div>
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
                placeholder={texts.search}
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
                <SelectItem value="all">{texts.all}</SelectItem>
                <SelectItem value="grain">{texts.grains}</SelectItem>
                <SelectItem value="vegetable">{texts.vegetables}</SelectItem>
                <SelectItem value="fruit">{texts.fruits}</SelectItem>
                <SelectItem value="oilseed">{texts.oilseeds}</SelectItem>
                <SelectItem value="spice">{texts.spices}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              <span className="ml-2 text-gray-500">{texts.loading}</span>
            </div>
          ) : (
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="w-full grid grid-cols-3 bg-white">
                <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white text-xs">
                  {texts.allPrices}
                </TabsTrigger>
                <TabsTrigger value="highest" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white text-xs">
                  {texts.highest}
                </TabsTrigger>
                <TabsTrigger value="lowest" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white text-xs">
                  {texts.lowest}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4 space-y-2">
                {filteredPrices.length > 0 ? (
                  filteredPrices.map((item, index) => (
                    <PriceCard key={index} item={item} language={language} texts={texts} getCropName={getCropName} />
                  ))
                ) : (
                  <Card className="border-gray-200 bg-white">
                    <CardContent className="py-8 text-center text-gray-500">
                      {texts.noResults}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="highest" className="mt-4 space-y-2">
                {sortedByHighest.slice(0, 10).map((item, index) => (
                  <PriceCard key={index} item={item} language={language} texts={texts} getCropName={getCropName} showRank={index + 1} />
                ))}
              </TabsContent>

              <TabsContent value="lowest" className="mt-4 space-y-2">
                {sortedByLowest.slice(0, 10).map((item, index) => (
                  <PriceCard key={index} item={item} language={language} texts={texts} getCropName={getCropName} showRank={index + 1} />
                ))}
              </TabsContent>
            </Tabs>
          )}

          {/* Disclaimer */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="py-3">
              <p className="text-xs text-amber-700">{texts.disclaimer}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

interface PriceCardProps {
  item: MarketPrice
  language: Language
  texts: ReturnType<typeof getTexts>
  getCropName: (item: MarketPrice) => string
  showRank?: number
}

function PriceCard({ item, language, texts, getCropName, showRank }: PriceCardProps) {
  const cropName = getCropName(item)
  const otherName = language === "english" ? "" : item.commodity

  return (
    <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="py-3 px-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {showRank && (
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs flex items-center justify-center font-medium">
                  {showRank}
                </span>
              )}
              <div>
                <h3 className="font-medium text-gray-800">{cropName}</h3>
                {otherName && <span className="text-xs text-gray-500">{otherName}</span>}
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">{texts.variety}: {item.variety}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-lg text-emerald-600">
              Rs. {item.modalPrice.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500">{texts.perQuintal}</p>
          </div>
        </div>
        
        {/* Price range */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-1 text-xs">
            <TrendingDown className="w-3 h-3 text-red-500" />
            <span className="text-gray-500">{texts.minPrice}:</span>
            <span className="text-gray-700">Rs. {item.minPrice.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <span className="text-gray-500">{texts.maxPrice}:</span>
            <span className="text-gray-700">Rs. {item.maxPrice.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
