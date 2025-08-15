"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { IncidentMap } from "@/components/incident-map"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import {
  AlertTriangle,
  Phone,
  MapPin,
  Clock,
  Shield,
  Activity,
  Car,
  Truck,
  AlertCircle,
  Plus,
  CheckCircle,
  Users,
  Zap,
} from "lucide-react"

// Types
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

interface SystemStatus {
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

interface EmergencyContact {
  id: string
  name: string
  phone: string
  type: "police" | "fire" | "medical" | "traffic" | "other"
  priority: number
}

// Mock data
const initialIncidents: Incident[] = [
  {
    id: "1",
    location: "Highway 101, Mile Marker 45",
    coordinates: { lat: 37.7749, lng: -122.4194 },
    severity: "critical",
    status: "detected",
    description: "Multi-vehicle collision detected with possible injuries",
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    estimatedVehicles: 3,
    estimatedInjuries: 2,
  },
  {
    id: "2",
    location: "Main Street & Oak Avenue",
    coordinates: { lat: 37.7849, lng: -122.4094 },
    severity: "medium",
    status: "responding",
    description: "Single vehicle accident, emergency services dispatched",
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    estimatedVehicles: 1,
    estimatedInjuries: 0,
  },
  {
    id: "3",
    location: "Interstate 280, Exit 19",
    coordinates: { lat: 37.7649, lng: -122.4294 },
    severity: "high",
    status: "reported",
    description: "Vehicle rollover reported, emergency units en route",
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
    estimatedVehicles: 1,
    estimatedInjuries: 1,
  },
  {
    id: "4",
    location: "Downtown Bridge",
    coordinates: { lat: 37.7549, lng: -122.4394 },
    severity: "low",
    status: "resolved",
    description: "Minor fender bender, cleared from roadway",
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    estimatedVehicles: 2,
    estimatedInjuries: 0,
  },
]

const systemStatus: SystemStatus = {
  cameras: { active: 28, total: 30 },
  sensors: { active: 47, total: 50 },
  aiConfidence: 96,
  responseTime: 2.1,
  lastUpdate: new Date(),
}

const emergencyContacts: EmergencyContact[] = [
  { id: "1", name: "Emergency Services", phone: "911", type: "police", priority: 1 },
  { id: "2", name: "Fire Department", phone: "(555) 123-4567", type: "fire", priority: 1 },
  { id: "3", name: "Police Department", phone: "(555) 123-4568", type: "police", priority: 1 },
  { id: "4", name: "EMS Services", phone: "(555) 123-4569", type: "medical", priority: 1 },
  { id: "5", name: "Highway Patrol", phone: "(555) 345-6789", type: "traffic", priority: 2 },
  { id: "6", name: "DOT Emergency", phone: "(555) 345-6790", type: "traffic", priority: 2 },
  { id: "7", name: "Trauma Center", phone: "(555) 234-5678", type: "medical", priority: 2 },
]

export default function AccidentDetectionDashboard() {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents)
  const [newIncidentOpen, setNewIncidentOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const { toast } = useToast()

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly update incident statuses
      setIncidents((prev) =>
        prev.map((incident) => {
          if (Math.random() < 0.15) {
            // 15% chance to update
            const statuses: Incident["status"][] = ["detected", "reported", "responding", "resolved"]
            const currentIndex = statuses.indexOf(incident.status)
            if (currentIndex < statuses.length - 1) {
              return { ...incident, status: statuses[currentIndex + 1] }
            }
          }
          return incident
        }),
      )
    }, 8000) // Update every 8 seconds

    return () => clearInterval(interval)
  }, [])

  const handleEmergencyReport = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((incident) => (incident.id === incidentId ? { ...incident, status: "reported" as const } : incident)),
    )
    toast({
      title: "🚨 Emergency Reported",
      description: "Incident has been reported to emergency services.",
    })
  }

  const handleDispatchEMS = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((incident) => (incident.id === incidentId ? { ...incident, status: "responding" as const } : incident)),
    )
    toast({
      title: "🚑 EMS Dispatched",
      description: "Emergency medical services have been dispatched.",
    })
  }

  const handleAddIncident = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    const newIncident: Incident = {
      id: Date.now().toString(),
      location: formData.get("location") as string,
      coordinates: {
        lat: Number.parseFloat(formData.get("latitude") as string),
        lng: Number.parseFloat(formData.get("longitude") as string),
      },
      severity: formData.get("severity") as Incident["severity"],
      status: "detected",
      description: formData.get("description") as string,
      timestamp: new Date(),
      estimatedVehicles: Number.parseInt(formData.get("vehicles") as string) || 1,
      estimatedInjuries: Number.parseInt(formData.get("injuries") as string) || 0,
    }

    setIncidents((prev) => [newIncident, ...prev])
    setNewIncidentOpen(false)
    toast({
      title: "✅ Incident Added",
      description: "New incident has been added to the system.",
    })

    // Reset form
    event.currentTarget.reset()
  }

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "detected":
        return "text-red-600"
      case "reported":
        return "text-orange-600"
      case "responding":
        return "text-blue-600"
      case "resolved":
        return "text-green-600"
      default:
        return "text-gray-600"
    }
  }

  const formatTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
    if (minutes < 1) return "Just now"
    if (minutes === 1) return "1 minute ago"
    return `${minutes} minutes ago`
  }

  const activeIncidents = incidents.filter((incident) => incident.status === "detected")
  const respondingIncidents = incidents.filter((incident) => incident.status === "responding")
  const todayIncidents = incidents.length
  const avgResponseTime = systemStatus.responseTime

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-7 w-7 text-red-600" />
              <div>
                <h1 className="font-bold text-xl">Accident Detection System</h1>
                <p className="text-xs text-gray-500">Real-time Emergency Response Dashboard</p>
              </div>
            </div>
            <Badge variant="outline" className="text-green-600 border-green-600">
              <CheckCircle className="w-4 h-4 mr-1" />
              System Online
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium">{currentTime.toLocaleTimeString()}</div>
            <div className="text-xs text-gray-500">{currentTime.toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-6">
        {/* Active Alerts */}
        {activeIncidents.length > 0 && (
          <Alert className="border-red-200 bg-red-50 animate-pulse">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">🚨 Active Emergency Detected!</AlertTitle>
            <AlertDescription className="text-red-700">
              {activeIncidents.length} active incident(s) requiring immediate attention.
              {respondingIncidents.length > 0 && ` ${respondingIncidents.length} units responding.`}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Incidents</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{activeIncidents.length}</div>
              <p className="text-xs text-muted-foreground">
                Total today: {todayIncidents} | Responding: {respondingIncidents.length}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Response Time</CardTitle>
              <Clock className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{avgResponseTime}min</div>
              <p className="text-xs text-muted-foreground">Target: &lt; 3min | Status: Excellent</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <Activity className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Optimal</div>
              <p className="text-xs text-muted-foreground">All systems operational</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Confidence</CardTitle>
              <Zap className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{systemStatus.aiConfidence}%</div>
              <Progress value={systemStatus.aiConfidence} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="alerts" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto">
              <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
              <TabsTrigger value="map">Live Map</TabsTrigger>
              <TabsTrigger value="system">System Status</TabsTrigger>
              <TabsTrigger value="emergency">Emergency Contacts</TabsTrigger>
            </TabsList>

            <Dialog open={newIncidentOpen} onOpenChange={setNewIncidentOpen}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Report Incident
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Report New Incident</DialogTitle>
                  <DialogDescription>Manually add a new incident to the emergency response system.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddIncident} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input id="location" name="location" required placeholder="Highway 101, Mile Marker 45" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="latitude">Latitude *</Label>
                      <Input id="latitude" name="latitude" type="number" step="any" required placeholder="37.7749" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="longitude">Longitude *</Label>
                      <Input
                        id="longitude"
                        name="longitude"
                        type="number"
                        step="any"
                        required
                        placeholder="-122.4194"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="vehicles">Vehicles Involved</Label>
                      <Input id="vehicles" name="vehicles" type="number" min="1" defaultValue="1" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="injuries">Estimated Injuries</Label>
                      <Input id="injuries" name="injuries" type="number" min="0" defaultValue="0" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity Level *</Label>
                    <Select name="severity" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select severity level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">🟢 Low - Minor incident</SelectItem>
                        <SelectItem value="medium">🟡 Medium - Moderate damage</SelectItem>
                        <SelectItem value="high">🟠 High - Serious accident</SelectItem>
                        <SelectItem value="critical">🔴 Critical - Life threatening</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      name="description"
                      required
                      placeholder="Describe the incident details..."
                      rows={3}
                    />
                  </div>
                  <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                    Report Incident
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <TabsContent value="alerts" className="space-y-4">
            <div className="grid gap-4">
              {incidents.map((incident) => (
                <Card
                  key={incident.id}
                  className={`border-l-4 ${incident.status === "detected" ? "border-l-red-500 bg-red-50" : incident.status === "responding" ? "border-l-blue-500 bg-blue-50" : incident.status === "resolved" ? "border-l-green-500 bg-green-50" : "border-l-orange-500 bg-orange-50"}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <AlertTriangle
                            className={`w-5 h-5 ${incident.severity === "critical" ? "text-red-600" : incident.severity === "high" ? "text-orange-500" : incident.severity === "medium" ? "text-yellow-500" : "text-blue-500"}`}
                          />
                          {incident.location}
                        </CardTitle>
                        <CardDescription className="text-sm">{incident.description}</CardDescription>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Car className="w-4 h-4" />
                            {incident.estimatedVehicles} vehicles
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {incident.estimatedInjuries} injuries
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={getSeverityColor(incident.severity)}>{incident.severity.toUpperCase()}</Badge>
                        <Badge variant="outline" className={getStatusColor(incident.status)}>
                          {incident.status.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {formatTimeAgo(incident.timestamp)}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {incident.coordinates.lat.toFixed(4)}, {incident.coordinates.lng.toFixed(4)}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {incident.status === "detected" && (
                          <>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleEmergencyReport(incident.id)}
                              className="animate-pulse"
                            >
                              <Phone className="w-4 h-4 mr-1" />
                              Call 911
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDispatchEMS(incident.id)}>
                              <Truck className="w-4 h-4 mr-1" />
                              Dispatch EMS
                            </Button>
                          </>
                        )}
                        {incident.status === "reported" && (
                          <Button size="sm" variant="outline" onClick={() => handleDispatchEMS(incident.id)}>
                            <Truck className="w-4 h-4 mr-1" />
                            Dispatch EMS
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="map">
            <IncidentMap incidents={incidents} />
          </TabsContent>

          <TabsContent value="system">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    Camera Network
                  </CardTitle>
                  <CardDescription>Traffic and surveillance cameras</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Active Cameras</span>
                      <span className="font-medium text-green-600">
                        {systemStatus.cameras.active}/{systemStatus.cameras.total}
                      </span>
                    </div>
                    <Progress value={(systemStatus.cameras.active / systemStatus.cameras.total) * 100} />
                    <div className="text-sm text-gray-600">
                      <p>Coverage: 93% of monitored areas</p>
                      <p>Last maintenance: 2 days ago</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-orange-600" />
                    Sensor Network
                  </CardTitle>
                  <CardDescription>IoT sensors and detection devices</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Active Sensors</span>
                      <span className="font-medium text-green-600">
                        {systemStatus.sensors.active}/{systemStatus.sensors.total}
                      </span>
                    </div>
                    <Progress value={(systemStatus.sensors.active / systemStatus.sensors.total) * 100} />
                    <div className="text-sm text-gray-600">
                      <p>Coverage: 94% of highway network</p>
                      <p>Signal strength: Excellent</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-purple-600" />
                    AI Detection Model
                  </CardTitle>
                  <CardDescription>Machine learning accuracy and performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Confidence Level</span>
                        <span className="font-medium text-purple-600">{systemStatus.aiConfidence}%</span>
                      </div>
                      <Progress value={systemStatus.aiConfidence} />
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>Model version: v3.2.1</p>
                      <p>Last training: 1 week ago</p>
                      <p>False positive rate: 2.1%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-green-600" />
                    Response Metrics
                  </CardTitle>
                  <CardDescription>Emergency response performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Avg Response Time</span>
                      <span className="font-medium text-green-600">{systemStatus.responseTime} min</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>Target: &lt; 3 minutes</p>
                      <p>This month: 2.1 min avg</p>
                      <p>Best time today: 1.3 min</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="emergency">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {emergencyContacts.map((contact) => (
                <Card key={contact.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {contact.type === "police" && <Shield className="w-5 h-5 text-blue-600" />}
                      {contact.type === "fire" && <AlertTriangle className="w-5 h-5 text-red-600" />}
                      {contact.type === "medical" && <Truck className="w-5 h-5 text-green-600" />}
                      {contact.type === "traffic" && <Car className="w-5 h-5 text-orange-600" />}
                      {contact.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      className="w-full"
                      variant={contact.priority === 1 ? "default" : "outline"}
                      onClick={() => {
                        toast({
                          title: "📞 Calling Emergency Services",
                          description: `Dialing ${contact.phone}...`,
                        })
                      }}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      {contact.phone}
                    </Button>
                    <div className="flex justify-between items-center">
                      <Badge variant="secondary" className="w-fit">
                        {contact.type.toUpperCase()}
                      </Badge>
                      {contact.priority === 1 && (
                        <Badge variant="destructive" className="text-xs">
                          Priority
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
