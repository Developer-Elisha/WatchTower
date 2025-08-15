import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { getIncidents, createIncident } from "@/lib/database"

export async function GET() {
  try {
    const incidents = await getIncidents()
    return NextResponse.json(incidents)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch incidents" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const incident = await createIncident({
      ...body,
      reportedBy: session.user?.id,
    })

    return NextResponse.json(incident, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create incident" }, { status: 500 })
  }
}
