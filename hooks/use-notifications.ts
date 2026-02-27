"use client"

import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"

interface NotificationState {
  isSupported: boolean
  permission: NotificationPermission | "default"
  isEnabled: boolean
}

export function useNotifications() {
  const [state, setState] = useState<NotificationState>({
    isSupported: false,
    permission: "default",
    isEnabled: false,
  })

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const savedEnabled = localStorage.getItem("kisan-notifications-enabled") === "true"
      setState({
        isSupported: true,
        permission: Notification.permission,
        isEnabled: Notification.permission === "granted" && savedEnabled,
      })
    }
  }, [])

  const requestPermission = useCallback(async () => {
    if (!state.isSupported) {
      toast.error("Notifications not supported")
      return false
    }

    try {
      const permission = await Notification.requestPermission()
      const enabled = permission === "granted"
      
      if (enabled) {
        localStorage.setItem("kisan-notifications-enabled", "true")
        toast.success("Notifications enabled!")
      } else {
        toast.error("Notification permission denied")
      }

      setState(prev => ({
        ...prev,
        permission,
        isEnabled: enabled,
      }))

      return enabled
    } catch (error) {
      console.error("Error requesting notification permission:", error)
      toast.error("Failed to enable notifications")
      return false
    }
  }, [state.isSupported])

  const disableNotifications = useCallback(() => {
    localStorage.setItem("kisan-notifications-enabled", "false")
    setState(prev => ({ ...prev, isEnabled: false }))
    toast.info("Notifications disabled")
  }, [])

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!state.isEnabled) return

    try {
      new Notification(title, {
        icon: "/icon.svg",
        badge: "/icon.svg",
        ...options,
      })
    } catch (error) {
      console.error("Error sending notification:", error)
    }
  }, [state.isEnabled])

  const sendMarketPriceAlert = useCallback((crop: string, price: string, change: string, isUp: boolean) => {
    if (!state.isEnabled) return

    const language = localStorage.getItem("kisan-dost-language") || "telugu"
    
    const titles = {
      telugu: `${crop} ధర ${isUp ? "పెరిగింది" : "తగ్గింది"}!`,
      hindi: `${crop} का भाव ${isUp ? "बढ़ा" : "गिरा"}!`,
      english: `${crop} price ${isUp ? "increased" : "decreased"}!`,
    }

    const bodies = {
      telugu: `కొత్త ధర: ${price} (${change})`,
      hindi: `नया भाव: ${price} (${change})`,
      english: `New price: ${price} (${change})`,
    }

    sendNotification(titles[language as keyof typeof titles] || titles.english, {
      body: bodies[language as keyof typeof bodies] || bodies.english,
      tag: `market-${crop}`,
    })
  }, [state.isEnabled, sendNotification])

  return {
    ...state,
    requestPermission,
    disableNotifications,
    sendNotification,
    sendMarketPriceAlert,
  }
}
