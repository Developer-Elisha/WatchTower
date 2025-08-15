import { NextResponse } from "next/server"
import { getEmergencyContacts } from "@/lib/database"

export async function GET() {
  try {
    const contacts = await getEmergencyContacts()
    return NextResponse.json(contacts)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch emergency contacts" }, { status: 500 })
  }
}
