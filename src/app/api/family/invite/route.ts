import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'
import { sendInvitationEmail } from '@/lib/email'
import { notificationService } from '@/lib/notifications'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { email, seniorId, role } = await request.json()
    console.log('Invite request:', { userId, email, seniorId, role })

    // Verify the current user owns this senior or has admin access
    const senior = await prisma.senior.findFirst({
      where: {
        id: seniorId,
        OR: [
          { userId: userId }, // Owner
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

    console.log('Senior found:', senior ? { id: senior.id, userId: senior.userId } : 'Not found')

    if (!senior) {
      return NextResponse.json({ error: 'Not authorized to invite to this senior' }, { status: 403 })
    }

    // Check if the user already exists in the system
    const invitedUser = await prisma.user.findUnique({
      where: { email }
    })

    if (invitedUser) {
      // User exists - create regular FamilyMembership
      const existing = await prisma.familyMembership.findUnique({
        where: {
          userId_seniorId: {
            userId: invitedUser.id,
            seniorId: seniorId
          }
        }
      })

      if (existing) {
        return NextResponse.json({ 
          error: 'User is already a family member' 
        }, { status: 400 })
      }

      const membership = await prisma.familyMembership.create({
        data: {
          userId: invitedUser.id,
          seniorId: seniorId,
          role: role,
          invitedBy: userId,
          status: 'PENDING'
        },
        include: {
          user: true,
          senior: true
        }
      })

      // Get inviter details for notification
      const inviter = await prisma.user.findUnique({
        where: { id: userId },
        select: { firstName: true, lastName: true, email: true }
      })

      const inviterName = inviter?.firstName && inviter?.lastName 
        ? `${inviter.firstName} ${inviter.lastName}`
        : inviter?.email || 'A family member'

      // Create notification for the invited user
      try {
        await notificationService.createNotification({
          userId: invitedUser.id,
          type: 'FAMILY_INVITATION',
          category: 'FAMILY',
          priority: 'HIGH',
          title: 'New Family Invitation',
          message: `${inviterName} has invited you to help manage ${membership.senior.name}'s care as a ${role.toLowerCase()}`,
          actionUrl: `/family`,
          actionText: 'Accept Invitation',
          metadata: {
            inviterName,
            seniorName: membership.senior.name,
            role: role,
            membershipId: membership.id
          },
          seniorId: seniorId
        })
      } catch (notificationError) {
        console.error('Failed to create family invitation notification:', notificationError)
        // Don't fail the invitation if notification fails
      }

      return NextResponse.json({ 
        type: 'membership', 
        data: membership 
      }, { status: 201 })
    } else {
      // User doesn't exist - create EmailInvitation
      const existingEmailInvite = await prisma.emailInvitation.findUnique({
        where: {
          email_seniorId: {
            email: email,
            seniorId: seniorId
          }
        }
      })

      if (existingEmailInvite) {
        return NextResponse.json({ 
          error: 'Email invitation already sent to this user' 
        }, { status: 400 })
      }

      // Generate secure token and expiration (7 days)
      const token = crypto.randomBytes(32).toString('hex')
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

      const emailInvitation = await prisma.emailInvitation.create({
        data: {
          email: email,
          seniorId: seniorId,
          role: role,
          invitedBy: userId,
          token: token,
          expiresAt: expiresAt
        },
        include: {
          senior: true,
          inviter: true
        }
      })

      // Send invitation email
      const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3003'}/invite/${token}`
      
      try {
        await sendInvitationEmail({
          to: email,
          inviterName: emailInvitation.inviter.firstName && emailInvitation.inviter.lastName 
            ? `${emailInvitation.inviter.firstName} ${emailInvitation.inviter.lastName}`
            : emailInvitation.inviter.email,
          inviterEmail: emailInvitation.inviter.email,
          seniorName: `${emailInvitation.senior.firstName} ${emailInvitation.senior.lastName}`,
          role: role,
          inviteUrl: inviteUrl,
          expiresAt: expiresAt
        })

        return NextResponse.json({ 
          type: 'email_invitation', 
          data: emailInvitation,
          inviteUrl: inviteUrl,
          message: `Invitation email sent to ${email}! They'll receive an email with signup instructions.`
        }, { status: 201 })
      } catch (emailError) {
        console.error('Failed to send invitation email:', emailError)
        
        // Email failed but invitation was created - return with fallback message
        return NextResponse.json({ 
          type: 'email_invitation', 
          data: emailInvitation,
          inviteUrl: inviteUrl,
          message: `Invitation created for ${email}. Email delivery failed - please share this link manually.`
        }, { status: 201 })
      }
    }
  } catch (error) {
    console.error('Error inviting family member:', error)
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })
    return NextResponse.json({ 
      error: 'Failed to invite family member',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}