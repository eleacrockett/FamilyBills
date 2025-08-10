import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { membershipId, seniorId } = await request.json()

    if (!membershipId || !seniorId) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Check if the current user has permission to remove members (must be OWNER or ADMIN)
    const currentUserMembership = await prisma.familyMembership.findFirst({
      where: {
        userId: userId,
        seniorId: seniorId,
        status: 'ACCEPTED',
        role: { in: ['OWNER', 'ADMIN'] }
      }
    })

    if (!currentUserMembership) {
      return NextResponse.json({ error: 'Not authorized to remove family members' }, { status: 403 })
    }

    // Get the membership to be removed
    const membershipToRemove = await prisma.familyMembership.findUnique({
      where: { id: membershipId }
    })

    if (!membershipToRemove) {
      return NextResponse.json({ error: 'Membership not found' }, { status: 404 })
    }

    // Prevent removing the owner unless they're removing themselves
    if (membershipToRemove.role === 'OWNER' && membershipToRemove.userId !== userId) {
      return NextResponse.json({ error: 'Cannot remove the owner' }, { status: 403 })
    }

    // Delete the membership
    await prisma.familyMembership.delete({
      where: { id: membershipId }
    })

    return NextResponse.json({ message: 'Family member removed successfully' })
  } catch (error) {
    console.error('Error removing family member:', error)
    return NextResponse.json({ error: 'Failed to remove family member' }, { status: 500 })
  }
}