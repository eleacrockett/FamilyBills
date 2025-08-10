import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'
import { notificationService } from '@/lib/notifications'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      console.log('Accept invitation: No userId')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    console.log('Accept invitation request:', { userId, membershipId: id })

    // Find the membership invitation
    const membership = await prisma.familyMembership.findUnique({
      where: { id },
      include: {
        user: true,
        senior: true
      }
    })

    console.log('Membership found:', membership ? { id: membership.id, status: membership.status } : 'Not found')

    if (!membership) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }

    // Verify this invitation is for the current user
    if (membership.userId !== userId) {
      return NextResponse.json({ error: 'This invitation is not for you' }, { status: 403 })
    }

    // Check if already accepted or declined
    if (membership.status !== 'PENDING') {
      return NextResponse.json({ 
        error: `Invitation has already been ${membership.status.toLowerCase()}` 
      }, { status: 409 })
    }

    // Accept the invitation
    const updatedMembership = await prisma.familyMembership.update({
      where: { id },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date()
      },
      include: {
        user: true,
        senior: true
      }
    })

    // Get inviter information separately
    const inviter = await prisma.user.findUnique({
      where: { id: membership.invitedBy },
      select: { firstName: true, lastName: true, email: true }
    })

    // Create success notification for the inviter
    const inviterName = inviter?.firstName && inviter?.lastName
      ? `${inviter.firstName} ${inviter.lastName}`
      : inviter?.email || 'Someone'

    const userName = updatedMembership.user.firstName && updatedMembership.user.lastName
      ? `${updatedMembership.user.firstName} ${updatedMembership.user.lastName}`
      : updatedMembership.user.email

    try {
      await notificationService.createNotification({
        userId: membership.invitedBy,
        type: 'FAMILY_INVITATION',
        category: 'FAMILY',
        priority: 'MEDIUM',
        title: 'Family Invitation Accepted',
        message: `${userName} has accepted your invitation to help manage ${updatedMembership.senior.name}'s care`,
        actionUrl: `/family`,
        actionText: 'View Family',
        metadata: {
          acceptedUserName: userName,
          seniorName: updatedMembership.senior.name,
          role: updatedMembership.role
        },
        seniorId: updatedMembership.seniorId
      })
    } catch (notificationError) {
      console.error('Failed to create acceptance notification:', notificationError)
      // Don't fail the acceptance if notification fails
    }

    return NextResponse.json({ 
      message: 'Invitation accepted successfully',
      membership: updatedMembership 
    }, { status: 200 })
  } catch (error) {
    console.error('Error accepting family membership:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })
    return NextResponse.json({ error: 'Failed to accept invitation' }, { status: 500 })
  }
}