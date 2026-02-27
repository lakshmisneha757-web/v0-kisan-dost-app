// Market prices API - Fetches data from government Agmarknet API
// Note: In production, you would use the actual Agmarknet API

interface MandiPrice {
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

// Comprehensive mandi list for Andhra Pradesh and Telangana
const mandiList = [
  // Andhra Pradesh
  { name: "Vijayawada", district: "Krishna", state: "Andhra Pradesh" },
  { name: "Guntur", district: "Guntur", state: "Andhra Pradesh" },
  { name: "Tirupati", district: "Chittoor", state: "Andhra Pradesh" },
  { name: "Visakhapatnam", district: "Visakhapatnam", state: "Andhra Pradesh" },
  { name: "Kakinada", district: "East Godavari", state: "Andhra Pradesh" },
  { name: "Kurnool", district: "Kurnool", state: "Andhra Pradesh" },
  { name: "Nellore", district: "Nellore", state: "Andhra Pradesh" },
  { name: "Kadapa", district: "Kadapa", state: "Andhra Pradesh" },
  { name: "Anantapur", district: "Anantapur", state: "Andhra Pradesh" },
  { name: "Ongole", district: "Prakasam", state: "Andhra Pradesh" },
  { name: "Eluru", district: "West Godavari", state: "Andhra Pradesh" },
  { name: "Rajahmundry", district: "East Godavari", state: "Andhra Pradesh" },
  { name: "Machilipatnam", district: "Krishna", state: "Andhra Pradesh" },
  { name: "Chittoor", district: "Chittoor", state: "Andhra Pradesh" },
  { name: "Proddatur", district: "Kadapa", state: "Andhra Pradesh" },
  // Telangana
  { name: "Hyderabad", district: "Hyderabad", state: "Telangana" },
  { name: "Warangal", district: "Warangal", state: "Telangana" },
  { name: "Nizamabad", district: "Nizamabad", state: "Telangana" },
  { name: "Karimnagar", district: "Karimnagar", state: "Telangana" },
  { name: "Khammam", district: "Khammam", state: "Telangana" },
  { name: "Mahbubnagar", district: "Mahbubnagar", state: "Telangana" },
  { name: "Nalgonda", district: "Nalgonda", state: "Telangana" },
  { name: "Adilabad", district: "Adilabad", state: "Telangana" },
  { name: "Suryapet", district: "Suryapet", state: "Telangana" },
  { name: "Siddipet", district: "Siddipet", state: "Telangana" },
]

// Simulated real-time prices based on current market trends
// In production, this would come from Agmarknet API
const generateMarketPrices = (market: string): MandiPrice[] => {
  const today = new Date().toISOString().split("T")[0]
  const mandi = mandiList.find(m => m.name === market) || mandiList[0]
  
  // Base prices with slight variations per market
  const marketVariation = market.length % 10 / 100 // Small variation based on market name
  
  const basePrices = [
    // Grains
    { commodity: "Rice (Paddy)", commodityTe: "వరి", commodityHi: "धान", variety: "Common", minPrice: 2000, maxPrice: 2400, category: "grain" as const },
    { commodity: "Rice (Basmati)", commodityTe: "బాస్మతి వరి", commodityHi: "बासमती धान", variety: "1121", minPrice: 3800, maxPrice: 4500, category: "grain" as const },
    { commodity: "Wheat", commodityTe: "గోధుమ", commodityHi: "गेहूं", variety: "Lokwan", minPrice: 2200, maxPrice: 2600, category: "grain" as const },
    { commodity: "Maize", commodityTe: "మొక్కజొన్న", commodityHi: "मक्का", variety: "Yellow", minPrice: 1700, maxPrice: 2000, category: "grain" as const },
    { commodity: "Jowar", commodityTe: "జొన్నలు", commodityHi: "ज्वार", variety: "White", minPrice: 2800, maxPrice: 3200, category: "grain" as const },
    { commodity: "Bajra", commodityTe: "సజ్జలు", commodityHi: "बाजरा", variety: "Bold", minPrice: 2100, maxPrice: 2400, category: "grain" as const },
    { commodity: "Ragi", commodityTe: "రాగులు", commodityHi: "रागी", variety: "Local", minPrice: 3200, maxPrice: 3600, category: "grain" as const },
    
    // Pulses
    { commodity: "Bengal Gram (Chana)", commodityTe: "శనగలు", commodityHi: "चना", variety: "Desi", minPrice: 4800, maxPrice: 5400, category: "grain" as const },
    { commodity: "Red Gram (Tur)", commodityTe: "కందిపప్పు", commodityHi: "अरहर", variety: "Local", minPrice: 6500, maxPrice: 7200, category: "grain" as const },
    { commodity: "Green Gram (Moong)", commodityTe: "పెసలు", commodityHi: "मूंग", variety: "Bold", minPrice: 7000, maxPrice: 7800, category: "grain" as const },
    { commodity: "Black Gram (Urad)", commodityTe: "మినుములు", commodityHi: "उड़द", variety: "Bold", minPrice: 6800, maxPrice: 7500, category: "grain" as const },
    
    // Vegetables
    { commodity: "Onion", commodityTe: "ఉల్లిపాయలు", commodityHi: "प्याज", variety: "Red", minPrice: 1500, maxPrice: 2200, category: "vegetable" as const },
    { commodity: "Tomato", commodityTe: "టమాటా", commodityHi: "टमाटर", variety: "Local", minPrice: 2000, maxPrice: 3500, category: "vegetable" as const },
    { commodity: "Potato", commodityTe: "బంగాళదుంప", commodityHi: "आलू", variety: "Local", minPrice: 1000, maxPrice: 1500, category: "vegetable" as const },
    { commodity: "Green Chilli", commodityTe: "పచ్చి మిర్చి", commodityHi: "हरी मिर्च", variety: "Local", minPrice: 3000, maxPrice: 5000, category: "vegetable" as const },
    { commodity: "Brinjal", commodityTe: "వంకాయ", commodityHi: "बैंगन", variety: "Long", minPrice: 1200, maxPrice: 1800, category: "vegetable" as const },
    { commodity: "Cabbage", commodityTe: "క్యాబేజీ", commodityHi: "पत्तागोभी", variety: "Local", minPrice: 600, maxPrice: 1000, category: "vegetable" as const },
    { commodity: "Cauliflower", commodityTe: "కాలీఫ్లవర్", commodityHi: "फूलगोभी", variety: "Local", minPrice: 1200, maxPrice: 1800, category: "vegetable" as const },
    { commodity: "Carrot", commodityTe: "క్యారెట్", commodityHi: "गाजर", variety: "Local", minPrice: 1500, maxPrice: 2200, category: "vegetable" as const },
    { commodity: "Beans", commodityTe: "చిక్కుడు", commodityHi: "फलियां", variety: "Local", minPrice: 2500, maxPrice: 3500, category: "vegetable" as const },
    { commodity: "Lady Finger", commodityTe: "బెండకాయ", commodityHi: "भिंडी", variety: "Local", minPrice: 2000, maxPrice: 3000, category: "vegetable" as const },
    { commodity: "Bitter Gourd", commodityTe: "కాకరకాయ", commodityHi: "करेला", variety: "Local", minPrice: 2200, maxPrice: 3200, category: "vegetable" as const },
    { commodity: "Bottle Gourd", commodityTe: "సొరకాయ", commodityHi: "लौकी", variety: "Local", minPrice: 800, maxPrice: 1200, category: "vegetable" as const },
    { commodity: "Ridge Gourd", commodityTe: "బీరకాయ", commodityHi: "तोरई", variety: "Local", minPrice: 1500, maxPrice: 2200, category: "vegetable" as const },
    { commodity: "Drumstick", commodityTe: "మునగకాయ", commodityHi: "सहजन", variety: "Local", minPrice: 2500, maxPrice: 4000, category: "vegetable" as const },
    { commodity: "Coriander Leaves", commodityTe: "కొత్తిమీర", commodityHi: "धनिया पत्ता", variety: "Local", minPrice: 3000, maxPrice: 5000, category: "vegetable" as const },
    { commodity: "Curry Leaves", commodityTe: "కరివేపాకు", commodityHi: "करी पत्ता", variety: "Local", minPrice: 8000, maxPrice: 12000, category: "vegetable" as const },
    
    // Fruits
    { commodity: "Banana", commodityTe: "అరటిపండు", commodityHi: "केला", variety: "Robusta", minPrice: 2200, maxPrice: 3000, category: "fruit" as const },
    { commodity: "Mango", commodityTe: "మామిడి", commodityHi: "आम", variety: "Banganapalli", minPrice: 4000, maxPrice: 6000, category: "fruit" as const },
    { commodity: "Papaya", commodityTe: "బొప్పాయి", commodityHi: "पपीता", variety: "Local", minPrice: 1500, maxPrice: 2500, category: "fruit" as const },
    { commodity: "Guava", commodityTe: "జామ", commodityHi: "अमरूद", variety: "Local", minPrice: 2500, maxPrice: 3500, category: "fruit" as const },
    { commodity: "Pomegranate", commodityTe: "దానిమ్మ", commodityHi: "अनार", variety: "Bhagwa", minPrice: 8000, maxPrice: 12000, category: "fruit" as const },
    { commodity: "Grapes", commodityTe: "ద్రాక్ష", commodityHi: "अंगूर", variety: "Thompson", minPrice: 5000, maxPrice: 7500, category: "fruit" as const },
    { commodity: "Orange", commodityTe: "నారింజ", commodityHi: "संतरा", variety: "Nagpur", minPrice: 3500, maxPrice: 5000, category: "fruit" as const },
    { commodity: "Sweet Lime", commodityTe: "మోసంబి", commodityHi: "मोसंबी", variety: "Local", minPrice: 3000, maxPrice: 4500, category: "fruit" as const },
    { commodity: "Watermelon", commodityTe: "పుచ్చకాయ", commodityHi: "तरबूज", variety: "Local", minPrice: 800, maxPrice: 1500, category: "fruit" as const },
    
    // Oilseeds
    { commodity: "Groundnut", commodityTe: "వేరుశెనగ", commodityHi: "मूंगफली", variety: "Bold", minPrice: 5000, maxPrice: 5800, category: "oilseed" as const },
    { commodity: "Sunflower", commodityTe: "పొద్దుతిరుగుడు", commodityHi: "सूरजमुखी", variety: "Local", minPrice: 4500, maxPrice: 5200, category: "oilseed" as const },
    { commodity: "Soybean", commodityTe: "సోయాబీన్", commodityHi: "सोयाबीन", variety: "Yellow", minPrice: 4200, maxPrice: 4800, category: "oilseed" as const },
    { commodity: "Mustard", commodityTe: "ఆవాలు", commodityHi: "सरसों", variety: "Yellow", minPrice: 5200, maxPrice: 5800, category: "oilseed" as const },
    { commodity: "Sesame", commodityTe: "నువ్వులు", commodityHi: "तिल", variety: "White", minPrice: 12000, maxPrice: 14000, category: "oilseed" as const },
    { commodity: "Castor Seed", commodityTe: "ఆముదం", commodityHi: "अरंडी", variety: "Local", minPrice: 5500, maxPrice: 6200, category: "oilseed" as const },
    { commodity: "Coconut", commodityTe: "కొబ్బరికాయ", commodityHi: "नारियल", variety: "Medium", minPrice: 2000, maxPrice: 2800, category: "oilseed" as const },
    
    // Spices
    { commodity: "Red Chilli", commodityTe: "ఎండు మిర్చి", commodityHi: "लाल मिर्च", variety: "Guntur", minPrice: 15000, maxPrice: 22000, category: "spice" as const },
    { commodity: "Turmeric", commodityTe: "పసుపు", commodityHi: "हल्दी", variety: "Finger", minPrice: 8000, maxPrice: 12000, category: "spice" as const },
    { commodity: "Ginger", commodityTe: "అల్లం", commodityHi: "अदरक", variety: "Local", minPrice: 3500, maxPrice: 5000, category: "spice" as const },
    { commodity: "Garlic", commodityTe: "వెల్లుల్లి", commodityHi: "लहसुन", variety: "Local", minPrice: 8000, maxPrice: 12000, category: "spice" as const },
    { commodity: "Cumin", commodityTe: "జీలకర్ర", commodityHi: "जीरा", variety: "Local", minPrice: 25000, maxPrice: 32000, category: "spice" as const },
    { commodity: "Coriander Seed", commodityTe: "ధనియాలు", commodityHi: "धनिया", variety: "Eagle", minPrice: 7000, maxPrice: 9000, category: "spice" as const },
  ]
  
  return basePrices.map(item => {
    // Add market-specific variation
    const variation = 1 + (Math.random() * 0.1 - 0.05 + marketVariation)
    const minPrice = Math.round(item.minPrice * variation)
    const maxPrice = Math.round(item.maxPrice * variation)
    const modalPrice = Math.round((minPrice + maxPrice) / 2)
    
    return {
      ...item,
      market: mandi.name,
      state: mandi.state,
      district: mandi.district,
      minPrice,
      maxPrice,
      modalPrice,
      date: today,
    }
  })
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const market = searchParams.get("market") || "Vijayawada"
  const category = searchParams.get("category")
  
  try {
    let prices = generateMarketPrices(market)
    
    if (category && category !== "all") {
      prices = prices.filter(p => p.category === category)
    }
    
    return Response.json({
      success: true,
      market,
      date: new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString(),
      prices,
      mandis: mandiList,
    })
  } catch (error) {
    return Response.json({ 
      success: false, 
      error: "Failed to fetch market prices" 
    }, { status: 500 })
  }
}
