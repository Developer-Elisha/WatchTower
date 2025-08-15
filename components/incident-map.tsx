"use client"

import { useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, MapPin, Navigation } from "lucide-react"

interface Incident {
  id: string
  location: string
  coordinates: {
    lat: number
    lng: number
  }
  severity: "low" | "medium" | "high" | "critical"
  status: "detected" | "reported" | "responding" | "resolved"
  description: string
  timestamp: Date
  estimatedVehicles?: number
  estimatedInjuries?: number
}

interface IncidentMapProps {
  incidents: Incident[]
}

export function IncidentMap({ incidents }: IncidentMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500"
      case "high":
        return "bg-orange-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-blue-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "detected":
        return "🚨"
      case "reported":
        return "📞"
      case "responding":
        return "🚑"
      case "resolved":
        return "✅"
      default:
        return "❓"
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Live Incident Map
          <Badge variant="outline" className="ml-auto">
            <Navigation className="w-3 h-3 mr-1" />
            {incidents.length} incidents
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div
          ref={mapContainer}
          className="h-96 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg relative overflow-hidden border-2 border-gray-200"
          style={{
            backgroundImage: `url('/placeholder.svg?height=400&width=800&text=Interactive+Map+View')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Simulate incident markers */}
          {incidents.map((incident, index) => (
            <div
              key={incident.id}
              className={`absolute w-6 h-6 rounded-full ${getSeverityColor(incident.severity)} border-2 border-white cursor-pointer transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center text-white text-xs font-bold shadow-lg hover:scale-110 transition-transform ${incident.status === "detected" ? "animate-pulse" : ""}`}
              style={{
                left: `${15 + ((index * 18) % 70)}%`,
                top: `${25 + ((index * 12) % 50)}%`,
              }}
              onClick={() => setSelectedIncident(incident)}
              title={`${incident.location} - ${incident.severity}`}
            >
              {getStatusIcon(incident.status)}
            </div>
          ))}

          {/* Selected incident popup */}
          {selectedIncident && (
            <div className="absolute top-4 left-4 bg-white p-4 rounded-lg shadow-xl border-2 border-gray-200 max-w-sm z-10">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-gray-900">{selectedIncident.location}</h4>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">{selectedIncident.description}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <Badge className={getSeverityColor(selectedIncident.severity)} variant="default">
                      {selectedIncident.severity.toUpperCase()}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {selectedIncident.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>🚗 {selectedIncident.estimatedVehicles} vehicles</span>
                    <span>🏥 {selectedIncident.estimatedInjuries} injuries</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 text-lg font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* Map legend */}
          <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-lg border">
            <div className="text-xs font-semibold mb-2">Incident Severity</div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-xs">Critical</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span className="text-xs">High</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-xs">Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs">Low</span>
              </div>
            </div>
          </div>

          {/* Status indicators */}
          <div className="absolute top-4 right-4 bg-white p-2 rounded-lg shadow border text-xs">
            <div className="font-semibold mb-1">Status</div>
            <div className="space-y-1">
              <div>🚨 Detected</div>
              <div>📞 Reported</div>
              <div>🚑 Responding</div>
              <div>✅ Resolved</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
