import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { token } = await params

    if (!token) {
      return NextResponse.json({ error: 'Token required' }, { status: 400 })
    }

    // Find the email invitation
    const invitation = await prisma.emailInvitation.findUnique({
      where: { token },
      include: {
        senior: true,
        inviter: true
      }
    })

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }

    // Check if invitation is expired
    if (new Date() > new Date(invitation.expiresAt)) {
      return NextResponse.json({ error: 'Invitation has expired' }, { status: 410 })
    }

    // Check if already accepted/declined
    if (invitation.status !== 'PENDING') {
      return NextResponse.json({ 
        error: `Invitation has already been ${invitation.status.toLowerCase()}` 
      }, { status: 409 })
    }

    // Get the current user's email to verify they're accepting the right invitation
    const currentUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Verify the email matches
    if (currentUser.email !== invitation.email) {
      return NextResponse.json({ 
        error: 'This invitation was sent to a different email address' 
      }, { status: 403 })
    }

    // Check if user is already a family member
    const existingMembership = await prisma.familyMembership.findUnique({
      where: {
        userId_seniorId: {
          userId: userId,
          seniorId: invitation.seniorId
        }
      }
    })

    if (existingMembership) {
      // Mark invitation as accepted even though membership already exists
      await prisma.emailInvitation.update({
        where: { id: invitation.id },
        data: { status: 'ACCEPTED' }
      })
      
      return NextResponse.json({ 
        error: 'You are already a member of this family group' 
      }, { status: 409 })
    }

    // Create the family membership and mark invitation as accepted
    const [membership] = await prisma.$transaction([
      prisma.familyMembership.create({
        data: {
          userId: userId,
          seniorId: invitation.seniorId,
          role: invitation.role,
          invitedBy: invitation.invitedBy,
          status: 'ACCEPTED',
          acceptedAt: new Date()
        },
        include: {
          user: true,
          senior: true
        }
      }),
      prisma.emailInvitation.update({
        where: { id: invitation.id },
        data: { status: 'ACCEPTED' }
      })
    ])

    return NextResponse.json({ 
      message: 'Invitation accepted successfully',
      membership: membership 
    }, { status: 201 })
  } catch (error) {
    console.error('Error accepting invitation:', error)
    return NextResponse.json({ error: 'Failed to accept invitation' }, { status: 500 })
  }
}