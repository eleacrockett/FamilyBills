import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { membershipId, action } = await request.json() // action: 'accept' or 'decline'

    // Find the membership and verify it belongs to the current user
    const membership = await prisma.familyMembership.findFirst({
      where: {
        id: membershipId,
        userId: userId,
        status: 'PENDING'
      },
      include: {
        senior: true
      }
    })

    if (!membership) {
      return NextResponse.json({ 
        error: 'Invitation not found or already responded to' 
      }, { status: 404 })
    }

    // Update the membership status
    const updatedMembership = await prisma.familyMembership.update({
      where: { id: membershipId },
      data: {
        status: action === 'accept' ? 'ACCEPTED' : 'DECLINED',
        acceptedAt: action === 'accept' ? new Date() : null
      },
      include: {
        user: true,
        senior: true
      }
    })

    // Create activity log
    if (action === 'accept') {
      await prisma.activity.create({
        data: {
          type: 'SENIOR_ADDED',
          title: 'Family Member Joined',
          description: `${membership.user.firstName} joined as ${membership.role.toLowerCase()} for ${membership.senior.name}`,
          seniorId: membership.seniorId,
          userId: userId
        }
      })
    }

    return NextResponse.json(updatedMembership)
  } catch (error) {
    console.error('Error responding to invitation:', error)
    return NextResponse.json({ error: 'Failed to respond to invitation' }, { status: 500 })
  }
}