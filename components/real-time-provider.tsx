"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import type { Incident, SystemStatus } from "@/types"

interface RealTimeContextType {
  incidents: Incident[]
  systemStatus: SystemStatus | null
  updateIncident: (id: string, status: string) => void
  addIncident: (incident: Omit<Incident, "id" | "timestamp">) => void
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined)

export function useRealTime() {
  const context = useContext(RealTimeContext)
  if (!context) {
    throw new Error("useRealTime must be used within RealTimeProvider")
  }
  return context
}

export function RealTimeProvider({ children }: { children: React.ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null)

  // Fetch initial data
  useEffect(() => {
    fetchIncidents()
    fetchSystemStatus()

    // Set up polling for real-time updates
    const interval = setInterval(() => {
      fetchIncidents()
      fetchSystemStatus()
    }, 5000) // Poll every 5 seconds

    return () => clearInterval(interval)
  }, [])

  const fetchIncidents = async () => {
    try {
      const response = await fetch("/api/incidents")
      if (response.ok) {
        const data = await response.json()
        setIncidents(data)
      }
    } catch (error) {
      console.error("Error fetching incidents:", error)
    }
  }

  const fetchSystemStatus = async () => {
    try {
      const response = await fetch("/api/system-status")
      if (response.ok) {
        const data = await response.json()
        setSystemStatus(data)
      }
    } catch (error) {
      console.error("Error fetching system status:", error)
    }
  }

  const updateIncident = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/incidents/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        setIncidents((prev) =>
          prev.map((incident) => (incident.id === id ? { ...incident, status: status as any } : incident)),
        )
      }
    } catch (error) {
      console.error("Error updating incident:", error)
    }
  }

  const addIncident = async (incidentData: Omit<Incident, "id" | "timestamp">) => {
    try {
      const response = await fetch("/api/incidents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(incidentData),
      })

      if (response.ok) {
        const newIncident = await response.json()
        setIncidents((prev) => [newIncident, ...prev])
      }
    } catch (error) {
      console.error("Error adding incident:", error)
    }
  }

  return (
    <RealTimeContext.Provider
      value={{
        incidents,
        systemStatus,
        updateIncident,
        addIncident,
      }}
    >
      {children}
    </RealTimeContext.Provider>
  )
}
