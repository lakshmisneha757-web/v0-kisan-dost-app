export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")

  if (!lat || !lon) {
    return Response.json({ error: "Missing coordinates" }, { status: 400 })
  }

  try {
    // Using Open-Meteo API (free, no API key required)
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
    
    const response = await fetch(weatherUrl)
    const data = await response.json()

    if (!data.current) {
      throw new Error("No weather data")
    }

    // Map weather codes to conditions
    const getWeatherCondition = (code: number) => {
      if (code === 0) return { condition: "Clear", icon: "sun" }
      if (code <= 3) return { condition: "Partly Cloudy", icon: "cloud-sun" }
      if (code <= 49) return { condition: "Foggy", icon: "cloud" }
      if (code <= 59) return { condition: "Drizzle", icon: "cloud-drizzle" }
      if (code <= 69) return { condition: "Rain", icon: "cloud-rain" }
      if (code <= 79) return { condition: "Snow", icon: "cloud-snow" }
      if (code <= 99) return { condition: "Thunderstorm", icon: "cloud-lightning" }
      return { condition: "Unknown", icon: "cloud" }
    }

    const weather = getWeatherCondition(data.current.weather_code)

    return Response.json({
      temperature: Math.round(data.current.temperature_2m),
      humidity: data.current.relative_humidity_2m,
      windSpeed: Math.round(data.current.wind_speed_10m),
      condition: weather.condition,
      icon: weather.icon,
    })
  } catch (error) {
    return Response.json({ error: "Failed to fetch weather" }, { status: 500 })
  }
}

// Reverse geocoding to get location name
export async function POST(req: Request) {
  const { lat, lon } = await req.json()

  try {
    const geoUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
    const response = await fetch(geoUrl, {
      headers: { "User-Agent": "KisanDostApp/1.0" }
    })
    const data = await response.json()

    const address = data.address || {}
    const location = address.state_district || address.county || address.city || address.town || "Unknown"
    const state = address.state || ""
    const country = address.country || "India"

    return Response.json({
      location: `${location}${state ? ", " + state : ""}`,
      country,
    })
  } catch {
    return Response.json({ location: "Unknown Location", country: "India" })
  }
}
