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
    
    const updatedSenior = await prisma.senior.update({
      where: { id },
      data: updates,
      include: {
        medications: true,
        emergencyContacts: true,
        documents: true,
      }
    })

    return NextResponse.json(updatedSenior)
  } catch (error) {
    console.error('Failed to update senior:', error)
    return NextResponse.json({ error: 'Failed to update senior' }, { status: 500 })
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
      where: {
        bill: {
          seniorId: id
        }
      }
    })
    
    await prisma.billAttachment.deleteMany({
      where: {
        bill: {
          seniorId: id
        }
      }
    })
    
    await prisma.bill.deleteMany({
      where: { seniorId: id }
    })
    
    await prisma.medication.deleteMany({
      where: { seniorId: id }
    })
    
    await prisma.emergencyContact.deleteMany({
      where: { seniorId: id }
    })
    
    await prisma.document.deleteMany({
      where: { seniorId: id }
    })
    
    await prisma.activity.deleteMany({
      where: { seniorId: id }
    })

    await prisma.senior.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete senior:', error)
    return NextResponse.json({ error: 'Failed to delete senior' }, { status: 500 })
  }
}