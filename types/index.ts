export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "operator" | "viewer"
  createdAt: Date
}

export interface Incident {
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
  reportedBy?: string
  respondingUnits?: string[]
  estimatedVehicles?: number
  estimatedInjuries?: number
  images?: string[]
}

export interface SystemStatus {
  cameras: {
    active: number
    total: number
  }
  sensors: {
    active: number
    total: number
  }
  aiConfidence: number
  responseTime: number
  lastUpdate: Date
}

export interface EmergencyContact {
  id: string
  name: string
  phone: string
  type: "police" | "fire" | "medical" | "traffic" | "other"
  priority: number
}
