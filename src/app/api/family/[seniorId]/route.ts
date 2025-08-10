import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ seniorId: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { seniorId } = await params

    // Verify user has access to this senior
    const hasAccess = await prisma.senior.findFirst({
      where: {
        id: seniorId,
        OR: [
          { userId: userId }, // Owner
          {
            familyMemberships: {
              some: {
                userId: userId,
                status: 'ACCEPTED'
              }
            }
          }
        ]
      }
    })

    if (!hasAccess) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    // Get all family members for this senior
    const familyMembers = await prisma.familyMembership.findMany({
      where: { seniorId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            imageUrl: true
          }
        }
      },
      orderBy: [
        { role: 'asc' }, // OWNER first, then ADMIN, etc.
        { acceptedAt: 'asc' }
      ]
    })

    return NextResponse.json(familyMembers)
  } catch (error) {
    console.error('Error fetching family members:', error)
    return NextResponse.json({ error: 'Failed to fetch family members' }, { status: 500 })
  }
}