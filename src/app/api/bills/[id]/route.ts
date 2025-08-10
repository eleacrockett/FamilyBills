import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id
    const updates = await request.json()
    
    const updatedBill = await prisma.bill.update({
      where: { id },
      data: updates,
      include: {
        payments: true,
        attachments: true,
        senior: true,
      }
    })

    return NextResponse.json(updatedBill)
  } catch (error) {
    console.error('Failed to update bill:', error)
    return NextResponse.json({ error: 'Failed to update bill' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id
    
    // Delete related data first due to foreign key constraints
    await prisma.payment.deleteMany({
      where: { billId: id }
    })
    
    await prisma.billAttachment.deleteMany({
      where: { billId: id }
    })
    
    await prisma.activity.deleteMany({
      where: { billId: id }
    })

    await prisma.bill.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete bill:', error)
    return NextResponse.json({ error: 'Failed to delete bill' }, { status: 500 })
  }
}