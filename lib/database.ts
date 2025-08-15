let sql = null;

// Only import and initialize Neon if DATABASE_URL exists
if (process.env.DATABASE_URL) {
  const { neon } = require("@neondatabase/serverless");
  sql = neon(process.env.DATABASE_URL);
}

// Mock data for development when database is not available
const mockIncidents = [
  {
    id: "1",
    location: "Highway 101, Mile Marker 45",
    latitude: 37.7749,
    longitude: -122.4194,
    severity: "critical",
    status: "detected",
    description: "Multi-vehicle collision detected with possible injuries",
    created_at: new Date(Date.now() - 5 * 60 * 1000),
    coordinates: { lat: 37.7749, lng: -122.4194 },
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: "2",
    location: "Main Street & Oak Avenue",
    latitude: 37.7849,
    longitude: -122.4094,
    severity: "medium",
    status: "responding",
    description: "Single vehicle accident, emergency services dispatched",
    created_at: new Date(Date.now() - 15 * 60 * 1000),
    coordinates: { lat: 37.7849, lng: -122.4094 },
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
  },
];

const mockSystemStatus = {
  cameras_active: 24,
  cameras_total: 30,
  sensors_active: 45,
  sensors_total: 50,
  ai_confidence: 94.5,
  response_time: 2.3,
};

const mockEmergencyContacts = [
  { id: "1", name: "Emergency Services", phone: "911", contact_type: "police", priority: 1 },
  { id: "2", name: "Fire Department", phone: "(555) 123-4567", contact_type: "fire", priority: 1 },
  { id: "3", name: "Police Department", phone: "(555) 123-4568", contact_type: "police", priority: 1 },
  { id: "4", name: "EMS Services", phone: "(555) 123-4569", contact_type: "medical", priority: 1 },
];

export async function getIncidents() {
  if (!sql) {
    console.log("Using mock incident data - database not configured");
    return mockIncidents;
  }

  try {
    const incidents = await sql`
      SELECT 
        id,
        location,
        latitude,
        longitude,
        severity,
        status,
        description,
        estimated_vehicles,
        estimated_injuries,
        responding_units,
        images,
        created_at,
        updated_at
      FROM incidents 
      ORDER BY created_at DESC
    `;

    return incidents.map((incident) => ({
      ...incident,
      coordinates: {
        lat: Number.parseFloat(incident.latitude),
        lng: Number.parseFloat(incident.longitude),
      },
      timestamp: new Date(incident.created_at),
    }));
  } catch (error) {
    console.error("Error fetching incidents:", error);
    console.log("Falling back to mock data");
    return mockIncidents;
  }
}

export async function createIncident(incident: {
  location: string;
  coordinates: { lat: number; lng: number };
  severity: string;
  description: string;
  reportedBy?: string;
}) {
  if (!sql) {
    console.log("Using mock data - database not configured");
    const newIncident = {
      id: Date.now().toString(),
      ...incident,
      latitude: incident.coordinates.lat,
      longitude: incident.coordinates.lng,
      status: "detected",
      created_at: new Date(),
      timestamp: new Date(),
    };
    mockIncidents.unshift(newIncident);
    return newIncident;
  }

  try {
    const result = await sql`
      INSERT INTO incidents (
        location, latitude, longitude, severity, description, reported_by
      ) VALUES (
        ${incident.location},
        ${incident.coordinates.lat},
        ${incident.coordinates.lng},
        ${incident.severity},
        ${incident.description},
        ${incident.reportedBy || null}
      )
      RETURNING *
    `;
    return result[0];
  } catch (error) {
    console.error("Error creating incident:", error);
    throw error;
  }
}

export async function updateIncidentStatus(id: string, status: string) {
  if (!sql) {
    console.log("Using mock data - database not configured");
    const incident = mockIncidents.find((i) => i.id === id);
    if (incident) {
      incident.status = status as any;
    }
    return incident;
  }

  try {
    const result = await sql`
      UPDATE incidents 
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `;
    return result[0];
  } catch (error) {
    console.error("Error updating incident:", error);
    throw error;
  }
}

export async function getSystemStatus() {
  if (!sql) {
    console.log("Using mock system status - database not configured");
    return mockSystemStatus;
  }

  try {
    const status = await sql`
      SELECT * FROM system_status 
      ORDER BY updated_at DESC 
      LIMIT 1
    `;
    return status[0] || mockSystemStatus;
  } catch (error) {
    console.error("Error fetching system status:", error);
    return mockSystemStatus;
  }
}

export async function getEmergencyContacts() {
  if (!sql) {
    console.log("Using mock emergency contacts - database not configured");
    return mockEmergencyContacts;
  }

  try {
    const contacts = await sql`
      SELECT * FROM emergency_contacts 
      ORDER BY priority ASC, name ASC
    `;
    return contacts;
  } catch (error) {
    console.error("Error fetching emergency contacts:", error);
    return mockEmergencyContacts;
  }
}
