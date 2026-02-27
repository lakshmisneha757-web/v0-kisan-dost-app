"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Plus, Sprout, Droplets, Bug } from "lucide-react"
import { Language } from "@/lib/auth-context"

interface FarmCalendarProps {
  language: Language
}

interface CalendarEvent {
  id: string
  title: string
  titleEn: string
  date: string
  type: "sowing" | "irrigation" | "pesticide" | "harvest" | "fertilizer"
  crop?: string
}

const events: CalendarEvent[] = [
  { id: "1", title: "గోధుమ విత్తనం", titleEn: "Wheat Sowing", date: "2026-02-27", type: "sowing", crop: "గోధుమ" },
  { id: "2", title: "నీరు పెట్టడం", titleEn: "Irrigation", date: "2026-02-28", type: "irrigation", crop: "ఉల్లిపాయ" },
  { id: "3", title: "పురుగుల మందు", titleEn: "Pesticide Spray", date: "2026-03-01", type: "pesticide", crop: "గోధుమ" },
  { id: "4", title: "యూరియా వేయడం", titleEn: "Apply Urea", date: "2026-03-01", type: "fertilizer", crop: "గోధుమ" },
  { id: "5", title: "పంట కోత", titleEn: "Harvest", date: "2026-03-15", type: "harvest", crop: "గోధుమ" },
]

const eventTypeConfig = {
  sowing: { icon: Sprout, color: "bg-green-100 text-green-700", borderColor: "border-l-green-500" },
  irrigation: { icon: Droplets, color: "bg-blue-100 text-blue-700", borderColor: "border-l-blue-500" },
  pesticide: { icon: Bug, color: "bg-red-100 text-red-700", borderColor: "border-l-red-500" },
  harvest: { icon: Sprout, color: "bg-yellow-100 text-yellow-700", borderColor: "border-l-yellow-500" },
  fertilizer: { icon: Sprout, color: "bg-purple-100 text-purple-700", borderColor: "border-l-purple-500" },
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        title: "వ్యవసాయ క్యాలెండర్",
        subtitle: "మీ వ్యవసాయ పనులను ప్లాన్ చేయండి",
        upcomingTasks: "రాబోయే పనులు",
        add: "జోడించు",
        months: ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"],
        daysOfWeek: ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"],
      }
    case "hindi":
      return {
        title: "कृषि कैलेंडर",
        subtitle: "अपने कृषि कार्यों की योजना बनाएं",
        upcomingTasks: "आगामी कार्य",
        add: "जोड़ें",
        months: ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
        daysOfWeek: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
      }
    default:
      return {
        title: "Farm Calendar",
        subtitle: "Plan your farming activities",
        upcomingTasks: "Upcoming Tasks",
        add: "Add",
        months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
        daysOfWeek: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      }
  }
}

export function FarmCalendar({ language }: FarmCalendarProps) {
  const texts = getTexts(language)
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 27)) // Feb 27, 2026
  
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  
  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  
  const getEventsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return events.filter(e => e.date === dateStr)
  }
  
  const calendarDays = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i)
  }

  const upcomingEvents = events.filter(e => {
    const eventDate = new Date(e.date)
    return eventDate >= new Date(2026, 1, 27)
  }).slice(0, 4)

  return (
    <div className="flex flex-col gap-4 pb-4 -mx-4 -mt-4">
      {/* Header */}
      <div className="px-4 pt-4">
        <h1 className="text-xl font-semibold text-gray-800">{texts.title}</h1>
        <p className="text-sm text-gray-500">{texts.subtitle}</p>
      </div>

      {/* Calendar Card */}
      <div className="px-4">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <Button variant="ghost" size="icon" onClick={prevMonth} className="h-8 w-8">
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <h2 className="font-semibold text-gray-800">
                {texts.months[month]} {year}
              </h2>
              <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8">
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Days of Week */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {texts.daysOfWeek.map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="h-10" />
                }
                
                const dayEvents = getEventsForDate(day)
                const isToday = day === 27 && month === 1
                const hasEvents = dayEvents.length > 0
                
                return (
                  <button
                    key={day}
                    className={`h-10 rounded-lg text-sm font-medium relative transition-colors
                      ${isToday ? 'bg-emerald-500 text-white' : 'hover:bg-gray-100'}
                      ${hasEvents && !isToday ? 'text-emerald-600' : 'text-gray-700'}
                    `}
                  >
                    {day}
                    {hasEvents && (
                      <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isToday ? 'bg-white' : 'bg-emerald-500'}`} />
                    )}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Tasks */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">{texts.upcomingTasks}</h2>
          <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white h-8">
            <Plus className="h-4 w-4 mr-1" />
            {texts.add}
          </Button>
        </div>

        <div className="space-y-2">
          {upcomingEvents.map((event) => {
            const config = eventTypeConfig[event.type]
            const Icon = config.icon
            const eventDate = new Date(event.date)
            const dateStr = `${eventDate.getDate()} ${texts.months[eventDate.getMonth()].slice(0, 3)}`
            
            return (
              <Card key={event.id} className={`border-l-4 ${config.borderColor} shadow-sm`}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full ${config.color} flex items-center justify-center`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-800">{event.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>{dateStr}</span>
                        {event.crop && (
                          <>
                            <span>•</span>
                            <span>{event.crop}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
