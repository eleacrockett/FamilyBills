import { NextRequest, NextResponse } from 'next/server'
import { DatabaseService } from '@/lib/db-service'
import { auth } from '@clerk/nextjs/server'

const db = DatabaseService.getInstance()

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const activities = await db.getActivities(userId)
    return NextResponse.json(activities)
  } catch (error) {
    console.error('Error fetching activities:', error)
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 })
  }
}