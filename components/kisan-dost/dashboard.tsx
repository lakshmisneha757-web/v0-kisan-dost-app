"use client"

import { Cloud, Droplets, Wind, Sun, Sprout, TrendingUp, MessageCircle, Thermometer } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { TabType } from "@/app/page"

interface DashboardProps {
  onNavigate: (tab: TabType) => void
}

export function Dashboard({ onNavigate }: DashboardProps) {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-4 py-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-primary-foreground/20 flex items-center justify-center">
              <Sprout className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Kisan Dost</h1>
              <p className="text-sm text-primary-foreground/80">Your Digital Farming Friend</p>
            </div>
          </div>
        </div>
      </header>

      {/* Weather Card */}
      <div className="px-4 -mt-4">
        <div className="max-w-lg mx-auto">
          <Card className="bg-gradient-to-br from-card to-accent border-0 shadow-lg">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-medium">Today&apos;s Weather</CardTitle>
                <span className="text-sm text-muted-foreground">Nashik, Maharashtra</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Sun className="w-14 h-14 text-secondary" />
                  <div>
                    <p className="text-4xl font-bold">28°C</p>
                    <p className="text-muted-foreground">Sunny</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <span>65%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wind className="w-4 h-4 text-muted-foreground" />
                    <span>12 km/h</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <span>32°/24°</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-muted-foreground" />
                    <span>20%</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 bg-accent rounded-lg">
                <p className="text-sm">
                  <span className="font-medium">Advisory:</span> Good weather for wheat harvesting. 
                  Avoid irrigation for the next 2 days.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mt-6">
        <div className="max-w-lg mx-auto">
          <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2 bg-card hover:bg-accent"
              onClick={() => onNavigate("chat")}
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-primary" />
              </div>
              <div className="text-center">
                <p className="font-medium">Ask Kisan Dost</p>
                <p className="text-xs text-muted-foreground">Get instant advice</p>
              </div>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2 bg-card hover:bg-accent"
              onClick={() => onNavigate("crops")}
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Sprout className="w-5 h-5 text-primary" />
              </div>
              <div className="text-center">
                <p className="font-medium">Crop Planning</p>
                <p className="text-xs text-muted-foreground">Plan your crops</p>
              </div>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2 bg-card hover:bg-accent"
              onClick={() => onNavigate("market")}
            >
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-secondary" />
              </div>
              <div className="text-center">
                <p className="font-medium">Mandi Prices</p>
                <p className="text-xs text-muted-foreground">Today&apos;s rates</p>
              </div>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center gap-2 bg-card hover:bg-accent"
              onClick={() => onNavigate("chat")}
            >
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <Cloud className="w-5 h-5 text-destructive" />
              </div>
              <div className="text-center">
                <p className="font-medium">Plant Doctor</p>
                <p className="text-xs text-muted-foreground">Diagnose issues</p>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Market Highlights */}
      <div className="px-4 mt-6 mb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Market Highlights</h2>
            <Button variant="link" className="text-primary p-0 h-auto" onClick={() => onNavigate("market")}>
              View All
            </Button>
          </div>
          <div className="space-y-2">
            {[
              { crop: "Wheat (Gehun)", price: "2,450", change: "+120", up: true },
              { crop: "Rice (Chawal)", price: "3,200", change: "-50", up: false },
              { crop: "Onion (Pyaz)", price: "1,800", change: "+200", up: true },
            ].map((item) => (
              <Card key={item.crop} className="border-0 shadow-sm">
                <CardContent className="py-3 px-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.crop}</p>
                    <p className="text-sm text-muted-foreground">Per Quintal</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">Rs. {item.price}</p>
                    <p className={`text-sm ${item.up ? "text-primary" : "text-destructive"}`}>
                      {item.change}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
