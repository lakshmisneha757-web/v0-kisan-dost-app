"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Sprout, Calendar, MapPin, ChevronRight } from "lucide-react"
import { Language } from "@/lib/auth-context"

interface MyCropsProps {
  language: Language
}

interface Crop {
  id: string
  nameLocal: string
  nameEn: string
  stage: string
  stageColor: string
  area: string
  daysRemaining: number
}

interface Task {
  id: string
  title: string
  description?: string
  date: string
  quantity?: string
  cost?: string
  completed: boolean
  iconBg: string
}

const myCrops: Crop[] = [
  {
    id: "1",
    nameLocal: "గోధుమ",
    nameEn: "Wheat",
    stage: "వృద్ధి",
    stageColor: "bg-green-100 text-green-700",
    area: "3 ఎకరాలు",
    daysRemaining: 20
  },
  {
    id: "2",
    nameLocal: "ఉల్లిపాయ",
    nameEn: "Onion",
    stage: "మొలక",
    stageColor: "bg-yellow-100 text-yellow-700",
    area: "1.5 ఎకరాలు",
    daysRemaining: 46
  }
]

const todaysTasks: Task[] = [
  {
    id: "1",
    title: "vari pantaku eruvu",
    date: "27 Feb 2026",
    quantity: "Qty: 50 kg",
    cost: "₹1500",
    completed: false,
    iconBg: "bg-blue-100"
  },
  {
    id: "2",
    title: "యూరియా వేయడం",
    description: "గోధుమకు 50 kg యూరియా ప్రతి ఎకరం",
    date: "01 Mar 2026",
    quantity: "Qty: 150 kg",
    cost: "₹2100",
    completed: false,
    iconBg: "bg-green-100"
  },
  {
    id: "3",
    title: "కలుపు నాశక స్ప్రే",
    description: "ఉల్లిపాయ పొలంలో స్ప్రే చేయండి",
    date: "02 Mar 2026",
    completed: false,
    iconBg: "bg-orange-100"
  }
]

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        myCrops: "నా పంటలు",
        viewAll: "అన్ని చూడండి",
        todaysTasks: "ఈరోజు పనులు",
        daysRemaining: "రోజులు మిగిలాయి",
        acres: "ఎకరాలు",
        growth: "వృద్ధి",
        germination: "మొలక",
      }
    case "hindi":
      return {
        myCrops: "मेरी फसलें",
        viewAll: "सभी देखें",
        todaysTasks: "आज के काम",
        daysRemaining: "दिन शेष",
        acres: "एकड़",
        growth: "बढ़ोतरी",
        germination: "अंकुरण",
      }
    default:
      return {
        myCrops: "My Crops",
        viewAll: "View All",
        todaysTasks: "Today's Tasks",
        daysRemaining: "days remaining",
        acres: "acres",
        growth: "Growth",
        germination: "Germination",
      }
  }
}

export function MyCrops({ language }: MyCropsProps) {
  const texts = getTexts(language)
  return (
    <div className="flex flex-col gap-6 pb-4 -mx-4 -mt-4">
      {/* Header */}
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-800">{texts.myCrops}</h1>
          <Button variant="link" className="text-emerald-600 p-0 h-auto font-medium">
            {texts.viewAll} <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* Crops List */}
      <div className="px-4 space-y-3">
        {myCrops.map((crop) => (
          <Card key={crop.id} className="border border-gray-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Sprout className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">{crop.nameLocal}</h3>
                    <p className="text-sm text-gray-500">{crop.nameEn}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex items-center gap-3 mt-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${crop.stageColor}`}>
                  {crop.stage}
                </span>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{crop.area}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5 mt-2 text-sm text-gray-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>{crop.daysRemaining} {texts.daysRemaining}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Today's Tasks Section */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">{texts.todaysTasks}</h2>
          <Button variant="link" className="text-emerald-600 p-0 h-auto font-medium">
            {texts.viewAll} <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        <div className="space-y-3">
          {todaysTasks.map((task) => (
            <Card key={task.id} className="border border-gray-200 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full ${task.iconBg} flex items-center justify-center`}>
                      <Sprout className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{task.title}</h3>
                      {task.description && (
                        <p className="text-sm text-gray-500 mt-0.5">{task.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="text-xs text-emerald-600 font-medium">{task.date}</span>
                        {task.quantity && (
                          <span className="text-xs text-gray-500">{task.quantity}</span>
                        )}
                        {task.cost && (
                          <span className="text-xs text-gray-700 font-medium">{task.cost}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Checkbox 
                    className="h-6 w-6 rounded-full border-2 border-emerald-500 data-[state=checked]:bg-emerald-500"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
