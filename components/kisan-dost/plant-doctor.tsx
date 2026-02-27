"use client"

import { useState, useRef } from "react"
import { Camera, Upload, Loader2, AlertTriangle, CheckCircle, Leaf, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Language } from "@/lib/auth-context"

interface PlantDoctorProps {
  language: Language
}

const getTexts = (language: Language) => {
  switch (language) {
    case "telugu":
      return {
        title: "మొక్కల డాక్టర్",
        subtitle: "మీ పంట వ్యాధిని గుర్తించండి",
        uploadTitle: "పంట ఫోటో అప్‌లోడ్ చేయండి",
        uploadDesc: "ఆకు లేదా మొక్క ఫోటో తీసి అప్‌లోడ్ చేయండి",
        takePhoto: "ఫోటో తీయండి",
        uploadPhoto: "గ్యాలరీ నుండి ఎంచుకోండి",
        analyzing: "విశ్లేషిస్తున్నాము...",
        diagnosis: "రోగ నిర్ధారణ",
        treatment: "చికిత్స",
        prevention: "నివారణ",
        tryAnother: "మరొక ఫోటో",
        commonDiseases: "సాధారణ వ్యాధులు",
      }
    case "hindi":
      return {
        title: "पौधा डॉक्टर",
        subtitle: "अपनी फसल की बीमारी पहचानें",
        uploadTitle: "फसल की फोटो अपलोड करें",
        uploadDesc: "पत्ते या पौधे की फोटो लें और अपलोड करें",
        takePhoto: "फोटो लें",
        uploadPhoto: "गैलरी से चुनें",
        analyzing: "विश्लेषण हो रहा है...",
        diagnosis: "निदान",
        treatment: "उपचार",
        prevention: "रोकथाम",
        tryAnother: "दूसरी फोटो",
        commonDiseases: "आम बीमारियां",
      }
    default:
      return {
        title: "Plant Doctor",
        subtitle: "Identify crop diseases",
        uploadTitle: "Upload Crop Photo",
        uploadDesc: "Take a photo of the leaf or plant and upload",
        takePhoto: "Take Photo",
        uploadPhoto: "Choose from Gallery",
        analyzing: "Analyzing...",
        diagnosis: "Diagnosis",
        treatment: "Treatment",
        prevention: "Prevention",
        tryAnother: "Try Another Photo",
        commonDiseases: "Common Diseases",
      }
  }
}

const commonDiseases = [
  {
    name: { telugu: "ఆకు ముడత", hindi: "पत्ता मोड़क", english: "Leaf Curl" },
    crop: { telugu: "మిరప, టమోటా", hindi: "मिर्च, टमाटर", english: "Chili, Tomato" },
    icon: "🍃",
  },
  {
    name: { telugu: "తెగులు", hindi: "झुलसा", english: "Blight" },
    crop: { telugu: "ఆలు, టమోటా", hindi: "आलू, टमाटर", english: "Potato, Tomato" },
    icon: "🥔",
  },
  {
    name: { telugu: "తుప్పు", hindi: "रतुआ", english: "Rust" },
    crop: { telugu: "గోధుమ, మొక్కజొన్న", hindi: "गेहूं, मक्का", english: "Wheat, Maize" },
    icon: "🌾",
  },
  {
    name: { telugu: "పేనులు", hindi: "माहू", english: "Aphids" },
    crop: { telugu: "ఆవాలు, కూరగాయలు", hindi: "सरसों, सब्जियां", english: "Mustard, Vegetables" },
    icon: "🐛",
  },
]

interface DiagnosisResult {
  disease: string
  confidence: number
  treatment: string[]
  prevention: string[]
}

export function PlantDoctor({ language }: PlantDoctorProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<DiagnosisResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const texts = getTexts(language)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string)
        analyzeImage()
      }
      reader.readAsDataURL(file)
    }
  }

  const analyzeImage = () => {
    setIsAnalyzing(true)
    setResult(null)

    // Simulate AI analysis
    setTimeout(() => {
      const mockResults: DiagnosisResult[] = [
        {
          disease: language === "telugu" ? "ఆకు ముడత వైరస్" : language === "hindi" ? "पत्ता मोड़क वायरस" : "Leaf Curl Virus",
          confidence: 87,
          treatment: language === "telugu" 
            ? ["వెంటనే ప్రభావిత ఆకులను తొలగించండి", "ఇమిడాక్లోప్రిడ్ 0.5ml/L పిచికారి చేయండి", "వేప నూనె 5ml/L వాడండి"]
            : language === "hindi"
            ? ["प्रभावित पत्तियों को तुरंत हटाएं", "इमिडाक्लोप्रिड 0.5ml/L छिड़कें", "नीम तेल 5ml/L प्रयोग करें"]
            : ["Remove affected leaves immediately", "Spray Imidacloprid 0.5ml/L", "Use Neem oil 5ml/L"],
          prevention: language === "telugu"
            ? ["తెల్ల ఈగల నియంత్రణకు పసుపు జిగురు అట్టలు వాడండి", "ఆరోగ్యకరమైన విత్తనాలు మాత్రమే వాడండి", "క్రమం తప్పకుండా కలుపు మొక్కలు తీయండి"]
            : language === "hindi"
            ? ["सफेद मक्खी नियंत्रण के लिए पीले स्टिकी ट्रैप लगाएं", "स्वस्थ बीज ही प्रयोग करें", "नियमित रूप से खरपतवार निकालें"]
            : ["Use yellow sticky traps for whitefly control", "Use only healthy seeds", "Remove weeds regularly"],
        },
        {
          disease: language === "telugu" ? "బూజు తెగులు" : language === "hindi" ? "डाउनी मिल्ड्यू" : "Downy Mildew",
          confidence: 72,
          treatment: language === "telugu"
            ? ["మాంకోజెబ్ 2.5g/L పిచికారి చేయండి", "గాలి ప్రసరణ మెరుగుపరచండి", "నీటి పారుదల తగ్గించండి"]
            : language === "hindi"
            ? ["मैंकोज़ेब 2.5g/L छिड़कें", "हवा का संचार बढ़ाएं", "सिंचाई कम करें"]
            : ["Spray Mancozeb 2.5g/L", "Improve air circulation", "Reduce irrigation"],
          prevention: language === "telugu"
            ? ["మొక్కల మధ్య సరైన దూరం ఉంచండి", "ఉదయం నీరు పెట్టండి", "నిరోధక రకాలు ఉపయోగించండి"]
            : language === "hindi"
            ? ["पौधों के बीच उचित दूरी रखें", "सुबह पानी दें", "प्रतिरोधी किस्में उपयोग करें"]
            : ["Maintain proper spacing", "Water in the morning", "Use resistant varieties"],
        },
      ]

      setResult(mockResults[Math.floor(Math.random() * mockResults.length)])
      setIsAnalyzing(false)
    }, 2500)
  }

  const resetAnalysis = () => {
    setSelectedImage(null)
    setResult(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (cameraInputRef.current) cameraInputRef.current.value = ""
  }

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-800">{texts.title}</h1>
        <p className="text-sm text-gray-500">{texts.subtitle}</p>
      </div>

      {!selectedImage ? (
        <>
          {/* Upload Section */}
          <Card className="mb-6 border-2 border-dashed border-emerald-200 bg-emerald-50/50">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="font-medium text-gray-800 mb-2">{texts.uploadTitle}</h3>
              <p className="text-sm text-gray-500 mb-4">{texts.uploadDesc}</p>
              
              <div className="flex flex-col gap-3">
                <Button
                  className="w-full bg-emerald-500 hover:bg-emerald-600"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera className="w-4 h-4 mr-2" />
                  {texts.takePhoto}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {texts.uploadPhoto}
                </Button>
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileSelect}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileSelect}
              />
            </CardContent>
          </Card>

          {/* Common Diseases */}
          <div>
            <h3 className="font-medium text-gray-800 mb-3">{texts.commonDiseases}</h3>
            <div className="grid grid-cols-2 gap-3">
              {commonDiseases.map((disease, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-3">
                    <div className="text-2xl mb-2">{disease.icon}</div>
                    <p className="font-medium text-sm text-gray-800">
                      {disease.name[language]}
                    </p>
                    <p className="text-xs text-gray-500">
                      {disease.crop[language]}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Image Preview */}
          <div className="relative mb-4">
            <img
              src={selectedImage}
              alt="Uploaded plant"
              className="w-full h-48 object-cover rounded-lg"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white"
              onClick={resetAnalysis}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {isAnalyzing ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mx-auto mb-3" />
                <p className="text-gray-600">{texts.analyzing}</p>
              </CardContent>
            </Card>
          ) : result ? (
            <div className="space-y-4">
              {/* Diagnosis */}
              <Card className="border-amber-200 bg-amber-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-amber-600 font-medium">{texts.diagnosis}</p>
                      <p className="font-semibold text-gray-800">{result.disease}</p>
                      <p className="text-sm text-gray-500">{result.confidence}% confidence</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Treatment */}
              <Card className="border-emerald-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <p className="font-medium text-emerald-700">{texts.treatment}</p>
                  </div>
                  <ul className="space-y-2">
                    {result.treatment.map((item, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-emerald-500 mt-1">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Prevention */}
              <Card className="border-blue-200 bg-blue-50/50">
                <CardContent className="p-4">
                  <p className="font-medium text-blue-700 mb-3">{texts.prevention}</p>
                  <ul className="space-y-2">
                    {result.prevention.map((item, i) => (
                      <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Button
                variant="outline"
                className="w-full"
                onClick={resetAnalysis}
              >
                {texts.tryAnother}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
