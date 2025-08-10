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
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Find the membership invitation
    const membership = await prisma.familyMembership.findUnique({
      where: { id },
      include: {
        user: true,
        senior: true
      }
    })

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

    // Decline the invitation
    const updatedMembership = await prisma.familyMembership.update({
      where: { id },
      data: {
        status: 'DECLINED'
      },
      include: {
        user: true,
        senior: true
      }
    })

    // Create notification for the inviter
    const userName = updatedMembership.user.firstName && updatedMembership.user.lastName
      ? `${updatedMembership.user.firstName} ${updatedMembership.user.lastName}`
      : updatedMembership.user.email

    try {
      await notificationService.createNotification({
        userId: membership.invitedBy,
        type: 'FAMILY_INVITATION',
        category: 'FAMILY',
        priority: 'LOW',
        title: 'Family Invitation Declined',
        message: `${userName} has declined your invitation to help manage ${updatedMembership.senior.name}'s care`,
        actionUrl: `/family`,
        actionText: 'Manage Family',
        metadata: {
          declinedUserName: userName,
          seniorName: updatedMembership.senior.name,
          role: updatedMembership.role
        },
        seniorId: updatedMembership.seniorId
      })
    } catch (notificationError) {
      console.error('Failed to create decline notification:', notificationError)
      // Don't fail the decline if notification fails
    }

    return NextResponse.json({ 
      message: 'Invitation declined successfully',
      membership: updatedMembership 
    }, { status: 200 })
  } catch (error) {
    console.error('Error declining family membership:', error)
    return NextResponse.json({ error: 'Failed to decline invitation' }, { status: 500 })
  }
}