"use client"

import { useState } from "react"
import { Sprout, Droplets, Calendar, Sun, ChevronRight, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const soilTypes = [
  { value: "black", label: "Black Soil (Kali Mitti)" },
  { value: "red", label: "Red Soil (Lal Mitti)" },
  { value: "alluvial", label: "Alluvial Soil (Domat Mitti)" },
  { value: "sandy", label: "Sandy Soil (Balui Mitti)" },
  { value: "clay", label: "Clay Soil (Chiknai Mitti)" },
]

const seasons = [
  { value: "kharif", label: "Kharif (Monsoon)", months: "Jun-Oct" },
  { value: "rabi", label: "Rabi (Winter)", months: "Oct-Mar" },
  { value: "zaid", label: "Zaid (Summer)", months: "Mar-Jun" },
]

const waterAvailability = [
  { value: "high", label: "High (Canal/River)" },
  { value: "medium", label: "Medium (Well/Tubewell)" },
  { value: "low", label: "Low (Rainfed)" },
]

interface CropRecommendation {
  name: string
  nameHi: string
  season: string
  water: string
  duration: string
  profit: "high" | "medium" | "low"
  suitable: boolean
}

const cropDatabase: CropRecommendation[] = [
  { name: "Wheat", nameHi: "Gehun", season: "rabi", water: "medium", duration: "120-150 days", profit: "medium", suitable: true },
  { name: "Rice", nameHi: "Chawal", season: "kharif", water: "high", duration: "90-150 days", profit: "medium", suitable: true },
  { name: "Cotton", nameHi: "Kapas", season: "kharif", water: "medium", duration: "150-180 days", profit: "high", suitable: true },
  { name: "Sugarcane", nameHi: "Ganna", season: "zaid", water: "high", duration: "12-18 months", profit: "high", suitable: true },
  { name: "Onion", nameHi: "Pyaz", season: "rabi", water: "medium", duration: "90-120 days", profit: "high", suitable: true },
  { name: "Tomato", nameHi: "Tamatar", season: "rabi", water: "medium", duration: "60-90 days", profit: "medium", suitable: true },
  { name: "Groundnut", nameHi: "Moongfali", season: "kharif", water: "low", duration: "100-130 days", profit: "medium", suitable: true },
  { name: "Mustard", nameHi: "Sarson", season: "rabi", water: "low", duration: "110-140 days", profit: "medium", suitable: true },
  { name: "Chickpea", nameHi: "Chana", season: "rabi", water: "low", duration: "90-120 days", profit: "medium", suitable: true },
  { name: "Watermelon", nameHi: "Tarbooz", season: "zaid", water: "medium", duration: "70-90 days", profit: "high", suitable: true },
]

export function CropPlanning() {
  const [soil, setSoil] = useState<string>("")
  const [season, setSeason] = useState<string>("")
  const [water, setWater] = useState<string>("")
  const [showRecommendations, setShowRecommendations] = useState(false)

  const getRecommendations = () => {
    return cropDatabase.filter(crop => {
      const seasonMatch = !season || crop.season === season
      const waterMatch = !water || 
        (water === "high") || 
        (water === "medium" && crop.water !== "high") ||
        (water === "low" && crop.water === "low")
      return seasonMatch && waterMatch
    })
  }

  const handleGetRecommendations = () => {
    setShowRecommendations(true)
  }

  const recommendations = getRecommendations()

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-4 py-4">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-semibold">Crop Planning</h1>
          <p className="text-sm text-primary-foreground/80">Get personalized crop recommendations</p>
        </div>
      </header>

      <div className="px-4 py-4">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Input Form */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Sprout className="w-5 h-5 text-primary" />
                Tell us about your farm
              </CardTitle>
              <CardDescription>
                Select your conditions to get the best crop recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">1</span>
                  Soil Type
                </Label>
                <Select value={soil} onValueChange={setSoil}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your soil type" />
                  </SelectTrigger>
                  <SelectContent>
                    {soilTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">2</span>
                  Season
                </Label>
                <Select value={season} onValueChange={setSeason}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select growing season" />
                  </SelectTrigger>
                  <SelectContent>
                    {seasons.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label} ({s.months})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">3</span>
                  Water Availability
                </Label>
                <Select value={water} onValueChange={setWater}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select water source" />
                  </SelectTrigger>
                  <SelectContent>
                    {waterAvailability.map((w) => (
                      <SelectItem key={w.value} value={w.value}>
                        {w.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full mt-4" 
                size="lg"
                onClick={handleGetRecommendations}
              >
                Get Recommendations
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Recommendations */}
          {showRecommendations && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Check className="w-5 h-5 text-primary" />
                Recommended Crops ({recommendations.length})
              </h2>
              
              {recommendations.map((crop, index) => (
                <Card key={index} className="border-l-4 border-l-primary">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {crop.name}
                          <span className="text-muted-foreground font-normal text-sm ml-2">
                            ({crop.nameHi})
                          </span>
                        </h3>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            <Calendar className="w-3 h-3 mr-1" />
                            {crop.duration}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            <Droplets className="w-3 h-3 mr-1" />
                            {crop.water} water
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            <Sun className="w-3 h-3 mr-1" />
                            {seasons.find(s => s.value === crop.season)?.label.split(" ")[0]}
                          </Badge>
                        </div>
                      </div>
                      <Badge 
                        className={cn(
                          "text-xs",
                          crop.profit === "high" && "bg-primary text-primary-foreground",
                          crop.profit === "medium" && "bg-secondary text-secondary-foreground",
                          crop.profit === "low" && "bg-muted text-muted-foreground"
                        )}
                      >
                        {crop.profit} profit
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Tips Section */}
          <Card className="bg-accent border-0">
            <CardContent className="py-4">
              <h3 className="font-medium mb-2">Farming Tips</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>- Always test your soil before the season starts</li>
                <li>- Plan crop rotation to maintain soil health</li>
                <li>- Check weather forecast before sowing</li>
                <li>- Keep records of inputs and yields</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
