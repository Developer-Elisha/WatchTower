import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { updateIncidentStatus } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { status } = await request.json()
    const incident = await updateIncidentStatus(params.id, status)

    return NextResponse.json(incident)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update incident" }, { status: 500 })
  }
}
