import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'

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

    // Get all email invitations for this senior
    const emailInvitations = await prisma.emailInvitation.findMany({
      where: { seniorId },
      include: {
        inviter: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(emailInvitations)
  } catch (error) {
    console.error('Error fetching email invitations:', error)
    return NextResponse.json({ error: 'Failed to fetch email invitations' }, { status: 500 })
  }
}