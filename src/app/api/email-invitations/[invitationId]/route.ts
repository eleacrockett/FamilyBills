import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { invitationId } = await params

    // Find the invitation and verify permissions
    const invitation = await prisma.emailInvitation.findUnique({
      where: { id: invitationId },
      include: {
        senior: true
      }
    })

    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 })
    }

    // Verify the current user has permission to delete this invitation
    // They must be the senior owner or have admin/owner role in the family
    const hasPermission = await prisma.senior.findFirst({
      where: {
        id: invitation.seniorId,
        OR: [
          { userId: userId }, // Senior owner
          {
            familyMemberships: {
              some: {
                userId: userId,
                role: { in: ['OWNER', 'ADMIN'] },
                status: 'ACCEPTED'
              }
            }
          }
        ]
      }
    })

    if (!hasPermission) {
      return NextResponse.json({ error: 'Not authorized to delete this invitation' }, { status: 403 })
    }

    // Delete the invitation
    await prisma.emailInvitation.delete({
      where: { id: invitationId }
    })

    return NextResponse.json({ message: 'Email invitation deleted successfully' })
  } catch (error) {
    console.error('Error deleting email invitation:', error)
    return NextResponse.json({ error: 'Failed to delete invitation' }, { status: 500 })
  }
}