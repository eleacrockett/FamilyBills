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

    const seniors = await db.getSeniors(userId)
    return NextResponse.json(seniors)
  } catch (error) {
    console.error('Error fetching seniors:', error)
    return NextResponse.json({ error: 'Failed to fetch seniors' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const senior = await db.createSenior(body, userId)
    
    if (!senior) {
      return NextResponse.json({ error: 'Failed to create senior' }, { status: 500 })
    }
    
    return NextResponse.json(senior, { status: 201 })
  } catch (error) {
    console.error('Error creating senior:', error)
    return NextResponse.json({ error: 'Failed to create senior' }, { status: 500 })
  }
}