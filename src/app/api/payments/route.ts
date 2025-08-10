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

    const payments = await db.getUserPayments(userId)
    return NextResponse.json(payments)
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { billId, ...paymentData } = body
    
    const payment = await db.createPayment(billId, paymentData)
    
    if (!payment) {
      return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 })
    }
    
    // Create activity for the payment
    await db.createActivity({
      type: 'payment',
      title: 'Payment Completed',
      description: `Payment of $${payment.amount.toFixed(2)} completed`,
      billId,
      userId: paymentData.paidBy,
      timestamp: new Date()
    })
    
    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 })
  }
}