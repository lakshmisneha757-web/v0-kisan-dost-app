"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, Search, MapPin, RefreshCw, Filter, Bell, BellOff } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Language } from "@/lib/auth-context"
import { useNotifications } from "@/hooks/use-notifications"

interface MarketPricesProps {
  language: Language
}

interface MarketPrice {
  crop: string
  cropTe: string
  cropHi: string
  price: number
  change: number
  unit: string
  market: string
  category: "grain" | "vegetable" | "fruit" | "oilseed"
}

const marketPrices: MarketPrice[] = [
  { crop: "Wheat", cropTe: "గోధుమ", cropHi: "गेहूं", price: 2450, change: 120, unit: "quintal", market: "Vijayawada", category: "grain" },
  { crop: "Rice (Basmati)", cropTe: "బాస్మతి బియ్యం", cropHi: "बासमती चावल", price: 4200, change: 80, unit: "quintal", market: "Vijayawada", category: "grain" },
  { crop: "Rice (Common)", cropTe: "బియ్యం", cropHi: "चावल", price: 3200, change: -50, unit: "quintal", market: "Vijayawada", category: "grain" },
  { crop: "Maize", cropTe: "మొక్కజొన్న", cropHi: "मक्का", price: 1850, change: 45, unit: "quintal", market: "Vijayawada", category: "grain" },
  { crop: "Onion", cropTe: "ఉల్లిపాయ", cropHi: "प्याज", price: 1800, change: 200, unit: "quintal", market: "Vijayawada", category: "vegetable" },
  { crop: "Tomato", cropTe: "టమాటో", cropHi: "टमाटर", price: 2500, change: -150, unit: "quintal", market: "Vijayawada", category: "vegetable" },
  { crop: "Potato", cropTe: "బంగాళాదుంప", cropHi: "आलू", price: 1200, change: 50, unit: "quintal", market: "Vijayawada", category: "vegetable" },
  { crop: "Cabbage", cropTe: "క్యాబేజీ", cropHi: "पत्तागोभी", price: 800, change: -100, unit: "quintal", market: "Vijayawada", category: "vegetable" },
  { crop: "Cauliflower", cropTe: "కాలీఫ్లవర్", cropHi: "फूलगोभी", price: 1500, change: 75, unit: "quintal", market: "Vijayawada", category: "vegetable" },
  { crop: "Green Chilli", cropTe: "పచ్చి మిర్చి", cropHi: "हरी मिर्च", price: 3500, change: 300, unit: "quintal", market: "Vijayawada", category: "vegetable" },
  { crop: "Apple", cropTe: "ఆపిల్", cropHi: "सेब", price: 8000, change: -200, unit: "quintal", market: "Vijayawada", category: "fruit" },
  { crop: "Banana", cropTe: "అరటిపండు", cropHi: "केला", price: 2800, change: 100, unit: "quintal", market: "Vijayawada", category: "fruit" },
  { crop: "Grapes", cropTe: "ద్రాక్ష", cropHi: "अंगूर", price: 6500, change: 350, unit: "quintal", market: "Vijayawada", category: "fruit" },
  { crop: "Groundnut", cropTe: "వేరుశెనగ", cropHi: "मूंगफली", price: 5200, change: 150, unit: "quintal", market: "Vijayawada", category: "oilseed" },
  { crop: "Soybean", cropTe: "సోయాబీన్", cropHi: "सोयाबीन", price: 4800, change: -80, unit: "quintal", market: "Vijayawada", category: "oilseed" },
  { crop: "Mustard", cropTe: "ఆవాలు", cropHi: "सरसों", price: 5500, change: 200, unit: "quintal", market: "Vijayawada", category: "oilseed" },
]

const markets = ["Vijayawada", "Guntur", "Tirupati", "Visakhapatnam", "Kakinada"]

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        title: "మార్కెట్ ధరలు",
        subtitle: "ఈరోజు మార్కెట్ రేట్లు",
        search: "పంటలు శోధించండి...",
        all: "అన్ని",
        grains: "ధాన్యాలు",
        vegetables: "కూరగాయలు",
        fruits: "పండ్లు",
        oilseeds: "నూనె గింజలు",
        allPrices: "అన్ని ధరలు",
        gainers: "పెరిగినవి",
        losers: "తగ్గినవి",
        priceUp: "ధర పెరుగుదల",
        priceDown: "ధర తగ్గుదల",
        noResults: "మీ శోధనకు సరిపోలే పంటలు కనుగొనబడలేదు",
        disclaimer: "ధరలు సూచన మాత్రమే మరియు మారవచ్చు. ఖచ్చితమైన రేట్లు కోసం, మీ స్థానిక మండిని సంప్రదించండి.",
        perUnit: "ప్రతి క్వింటాల్",
        mandi: "మండి",
        enableNotifications: "ధర హెచ్చరికలు ప్రారంభించండి",
        notificationsOn: "హెచ్చరికలు ప్రారంభించబడ్డాయి",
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
        allPrices: "सभी भाव",
        gainers: "बढ़े हुए",
        losers: "गिरे हुए",
        priceUp: "भाव बढ़ा",
        priceDown: "भाव गिरा",
        noResults: "कोई फसल नहीं मिली",
        disclaimer: "भाव सूचनात्मक हैं और बदल सकते हैं। सटीक रेट के लिए अपनी स्थानीय मंडी से संपर्क करें।",
        perUnit: "प्रति क्विंटल",
        mandi: "मंडी",
        enableNotifications: "मूल्य अलर्ट चालू करें",
        notificationsOn: "अलर्ट चालू हैं",
      }
    default:
      return {
        title: "Market Prices",
        subtitle: "Today's Market Rates",
        search: "Search crops...",
        all: "All",
        grains: "Grains",
        vegetables: "Vegetables",
        fruits: "Fruits",
        oilseeds: "Oilseeds",
        allPrices: "All Prices",
        gainers: "Gainers",
        losers: "Losers",
        priceUp: "Price Up",
        priceDown: "Price Down",
        noResults: "No crops found matching your search",
        disclaimer: "Prices are indicative and may vary. Contact your local mandi for exact rates.",
        perUnit: "per quintal",
        mandi: "Mandi",
        enableNotifications: "Enable Price Alerts",
        notificationsOn: "Alerts Enabled",
      }
  }
}

export function MarketPrices({ language }: MarketPricesProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMarket, setSelectedMarket] = useState("Vijayawada")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const { isEnabled, requestPermission, disableNotifications, sendMarketPriceAlert } = useNotifications()
  
  const texts = getTexts(language)

  const filteredPrices = marketPrices.filter(item => {
    const cropName = language === "telugu" ? item.cropTe : language === "hindi" ? item.cropHi : item.crop
    const matchesSearch = item.crop.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          cropName.includes(searchQuery)
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const gainers = [...marketPrices].filter(p => p.change > 0).sort((a, b) => b.change - a.change).slice(0, 5)
  const losers = [...marketPrices].filter(p => p.change < 0).sort((a, b) => a.change - b.change).slice(0, 5)

  const handleNotificationToggle = async () => {
    if (isEnabled) {
      disableNotifications()
    } else {
      const enabled = await requestPermission()
      if (enabled) {
        // Send a test notification
        const testItem = gainers[0]
        if (testItem) {
          const cropName = language === "telugu" ? testItem.cropTe : language === "hindi" ? testItem.cropHi : testItem.crop
          sendMarketPriceAlert(cropName, `Rs. ${testItem.price}`, `+${testItem.change}`, true)
        }
      }
    }
  }

  const getCropName = (item: MarketPrice) => {
    return language === "telugu" ? item.cropTe : language === "hindi" ? item.cropHi : item.crop
  }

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
                  isEnabled && "bg-white/20"
                )}
                onClick={handleNotificationToggle}
              >
                {isEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <RefreshCw className="w-5 h-5" />
              </Button>
            </div>
          </div>
          {/* Notification status */}
          <div className="mt-2">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "text-xs border-white/30 hover:bg-white/20",
                isEnabled ? "bg-white/20 text-white" : "text-white/80"
              )}
              onClick={handleNotificationToggle}
            >
              {isEnabled ? (
                <>
                  <Bell className="w-3 h-3 mr-1" />
                  {texts.notificationsOn}
                </>
              ) : (
                <>
                  <BellOff className="w-3 h-3 mr-1" />
                  {texts.enableNotifications}
                </>
              )}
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
                        {market} {texts.mandi}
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
              </SelectContent>
            </Select>
          </div>

          {/* Tabs for different views */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="w-full grid grid-cols-3 bg-white">
              <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">{texts.allPrices}</TabsTrigger>
              <TabsTrigger value="gainers" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">{texts.gainers}</TabsTrigger>
              <TabsTrigger value="losers" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">{texts.losers}</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4 space-y-2">
              {filteredPrices.map((item, index) => (
                <PriceCard key={index} item={item} language={language} perUnit={texts.perUnit} />
              ))}
              {filteredPrices.length === 0 && (
                <Card className="border-gray-200 bg-white">
                  <CardContent className="py-8 text-center text-gray-500">
                    {texts.noResults}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="gainers" className="mt-4 space-y-2">
              <div className="mb-3">
                <Badge className="bg-emerald-500 text-white">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {texts.priceUp}
                </Badge>
              </div>
              {gainers.map((item, index) => (
                <PriceCard key={index} item={item} language={language} perUnit={texts.perUnit} />
              ))}
            </TabsContent>

            <TabsContent value="losers" className="mt-4 space-y-2">
              <div className="mb-3">
                <Badge variant="destructive">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  {texts.priceDown}
                </Badge>
              </div>
              {losers.map((item, index) => (
                <PriceCard key={index} item={item} language={language} perUnit={texts.perUnit} />
              ))}
            </TabsContent>
          </Tabs>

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

function PriceCard({ item, language, perUnit }: { item: MarketPrice; language: Language; perUnit: string }) {
  const isPositive = item.change >= 0
  const cropName = language === "telugu" ? item.cropTe : language === "hindi" ? item.cropHi : item.crop
  const otherName = language === "english" ? "" : item.crop

  return (
    <Card className="border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-800">{cropName}</h3>
              {otherName && <span className="text-sm text-gray-500">({otherName})</span>}
            </div>
            <p className="text-xs text-gray-500">{perUnit}</p>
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
