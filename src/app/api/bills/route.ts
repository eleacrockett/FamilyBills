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

    const bills = await db.getBills(userId)
    return NextResponse.json(bills)
  } catch (error) {
    console.error('Error fetching bills:', error)
    return NextResponse.json({ error: 'Failed to fetch bills' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const bill = await db.createBill(body)
    
    if (!bill) {
      return NextResponse.json({ error: 'Failed to create bill' }, { status: 500 })
    }
    
    return NextResponse.json(bill, { status: 201 })
  } catch (error) {
    console.error('Error creating bill:', error)
    return NextResponse.json({ error: 'Failed to create bill' }, { status: 500 })
  }
}