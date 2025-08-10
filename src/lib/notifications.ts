import { prisma } from '@/lib/database'
import { sendInvitationEmail, sendNotificationEmail } from '@/lib/email'

export interface CreateNotificationParams {
  userId: string
  type: NotificationType
  category: NotificationCategory
  priority?: NotificationPriority
  title: string
  message: string
  actionUrl?: string
  actionText?: string
  metadata?: Record<string, any>
  seniorId?: string
  billId?: string
  messageId?: string
  scheduledFor?: Date
  expiresAt?: Date
}

export type NotificationType = 
  | 'BILL_DUE'
  | 'BILL_OVERDUE' 
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_FAILED'
  | 'MESSAGE_RECEIVED'
  | 'MESSAGE_MENTION'
  | 'FAMILY_INVITATION'
  | 'SYSTEM_UPDATE'
  | 'REMINDER'

export type NotificationCategory = 'BILLS' | 'PAYMENTS' | 'MESSAGES' | 'FAMILY' | 'SYSTEM'

export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

class NotificationService {
  // Create a notification
  async createNotification(params: CreateNotificationParams) {
    try {
      const notification = await prisma.notification.create({
        data: params,
        include: {
          user: true,
          senior: { select: { name: true } },
          bill: { select: { name: true, amount: true } },
          relatedMessage: { 
            select: { 
              content: true, 
              sender: { select: { firstName: true, lastName: true } }
            }
          }
        }
      })

      // Check if user has email notifications enabled and should send email
      const preferences = await this.getUserNotificationPreferences(params.userId)
      if (preferences && this.shouldSendEmail(notification, preferences)) {
        await this.sendEmailNotification(notification)
      }

      return notification
    } catch (error) {
      console.error('Error creating notification:', error)
      throw error
    }
  }

  // Generate notification for bill due soon
  async createBillDueNotification(billId: string, daysUntilDue: number) {
    try {
      const bill = await prisma.bill.findUnique({
        where: { id: billId },
        include: { 
          senior: { 
            include: { 
              user: true,
              familyMemberships: { 
                where: { status: 'ACCEPTED' },
                include: { user: true }
              }
            }
          }
        }
      })

      if (!bill) throw new Error('Bill not found')

      const priority: NotificationPriority = daysUntilDue <= 1 ? 'HIGH' : 'MEDIUM'
      const urgencyText = daysUntilDue <= 1 ? 'tomorrow' : `in ${daysUntilDue} days`
      
      // Create notifications for senior owner and all family members
      const usersToNotify = [
        bill.senior.user,
        ...bill.senior.familyMemberships.map(fm => fm.user)
      ]

      const notifications = await Promise.all(
        usersToNotify.map(user => 
          this.createNotification({
            userId: user.id,
            type: 'BILL_DUE',
            category: 'BILLS',
            priority,
            title: `Bill Due ${urgencyText}`,
            message: `${bill.name} for ${bill.senior.name} ($${bill.amount}) is due ${urgencyText}`,
            actionUrl: `/bills/${bill.id}`,
            actionText: 'View Bill',
            metadata: { 
              billAmount: bill.amount,
              dueDate: bill.dueDate,
              daysUntilDue 
            },
            seniorId: bill.seniorId,
            billId: bill.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
          })
        )
      )

      return notifications
    } catch (error) {
      console.error('Error creating bill due notification:', error)
      throw error
    }
  }

  // Generate notification for overdue bill
  async createBillOverdueNotification(billId: string, daysOverdue: number) {
    try {
      const bill = await prisma.bill.findUnique({
        where: { id: billId },
        include: { 
          senior: { 
            include: { 
              user: true,
              familyMemberships: { 
                where: { status: 'ACCEPTED' },
                include: { user: true }
              }
            }
          }
        }
      })

      if (!bill) throw new Error('Bill not found')

      const overdueText = daysOverdue === 1 ? '1 day' : `${daysOverdue} days`
      
      const usersToNotify = [
        bill.senior.user,
        ...bill.senior.familyMemberships.map(fm => fm.user)
      ]

      const notifications = await Promise.all(
        usersToNotify.map(user => 
          this.createNotification({
            userId: user.id,
            type: 'BILL_OVERDUE',
            category: 'BILLS',
            priority: 'HIGH',
            title: 'Overdue Bill',
            message: `${bill.name} for ${bill.senior.name} ($${bill.amount}) is ${overdueText} overdue`,
            actionUrl: `/bills/${bill.id}`,
            actionText: 'Pay Now',
            metadata: { 
              billAmount: bill.amount,
              dueDate: bill.dueDate,
              daysOverdue 
            },
            seniorId: bill.seniorId,
            billId: bill.id
          })
        )
      )

      return notifications
    } catch (error) {
      console.error('Error creating bill overdue notification:', error)
      throw error
    }
  }

  // Generate notification for payment received
  async createPaymentReceivedNotification(paymentId: string) {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: { 
          bill: {
            include: {
              senior: { 
                include: { 
                  user: true,
                  familyMemberships: { 
                    where: { status: 'ACCEPTED' },
                    include: { user: true }
                  }
                }
              }
            }
          }
        }
      })

      if (!payment) throw new Error('Payment not found')

      const usersToNotify = [
        payment.bill.senior.user,
        ...payment.bill.senior.familyMemberships.map(fm => fm.user)
      ]

      const notifications = await Promise.all(
        usersToNotify.map(user => 
          this.createNotification({
            userId: user.id,
            type: 'PAYMENT_RECEIVED',
            category: 'PAYMENTS',
            priority: 'MEDIUM',
            title: 'Payment Processed',
            message: `Payment of $${payment.amount} for ${payment.bill.name} has been processed successfully`,
            actionUrl: `/payments/${paymentId}`,
            actionText: 'View Payment',
            metadata: { 
              paymentAmount: payment.amount,
              paymentMethod: payment.paymentMethodType,
              confirmationNumber: payment.confirmationNumber 
            },
            seniorId: payment.bill.seniorId,
            billId: payment.billId
          })
        )
      )

      return notifications
    } catch (error) {
      console.error('Error creating payment received notification:', error)
      throw error
    }
  }

  // Generate notification for new message
  async createMessageNotification(messageId: string) {
    try {
      const message = await prisma.message.findUnique({
        where: { id: messageId },
        include: { 
          sender: true,
          receiver: true
        }
      })

      if (!message) throw new Error('Message not found')

      let notifications = []

      // Direct message - notify receiver
      if (message.receiverId) {
        notifications.push(
          await this.createNotification({
            userId: message.receiverId,
            type: 'MESSAGE_RECEIVED',
            category: 'MESSAGES',
            priority: message.priority === 'URGENT' ? 'HIGH' : 'MEDIUM',
            title: 'New Message',
            message: `${message.sender.firstName} ${message.sender.lastName} sent you a message`,
            actionUrl: `/messages/${messageId}`,
            actionText: 'Read Message',
            metadata: { 
              messagePreview: message.content.substring(0, 100),
              senderName: `${message.sender.firstName} ${message.sender.lastName}`
            },
            seniorId: message.seniorId,
            messageId: message.id
          })
        )
      }

      // Handle mentions if any
      if (message.mentionedUserIds.length > 0) {
        const mentionNotifications = await Promise.all(
          message.mentionedUserIds.map(userId => 
            this.createNotification({
              userId,
              type: 'MESSAGE_MENTION',
              category: 'MESSAGES',
              priority: 'HIGH',
              title: 'You were mentioned',
              message: `${message.sender.firstName} ${message.sender.lastName} mentioned you in a message`,
              actionUrl: `/messages/${messageId}`,
              actionText: 'View Message',
              metadata: { 
                messagePreview: message.content.substring(0, 100),
                senderName: `${message.sender.firstName} ${message.sender.lastName}`
              },
              seniorId: message.seniorId,
              messageId: message.id
            })
          )
        )
        notifications.push(...mentionNotifications)
      }

      return notifications
    } catch (error) {
      console.error('Error creating message notification:', error)
      throw error
    }
  }

  // Generate notification for family invitation
  async createFamilyInvitationNotification(invitationId: string) {
    try {
      const invitation = await prisma.emailInvitation.findUnique({
        where: { id: invitationId },
        include: { 
          inviter: true,
          senior: true
        }
      })

      if (!invitation) throw new Error('Invitation not found')

      // For email invitations, we'll create a notification when they accept
      // and become a user. For now, we can create a system notification for the inviter.
      
      const notification = await this.createNotification({
        userId: invitation.invitedBy,
        type: 'FAMILY_INVITATION',
        category: 'FAMILY',
        priority: 'LOW',
        title: 'Family Invitation Sent',
        message: `Invitation sent to ${invitation.email} for ${invitation.senior.name}`,
        actionUrl: `/family`,
        actionText: 'Manage Family',
        metadata: { 
          invitedEmail: invitation.email,
          role: invitation.role,
          seniorName: invitation.senior.name
        },
        seniorId: invitation.seniorId
      })

      return [notification]
    } catch (error) {
      console.error('Error creating family invitation notification:', error)
      throw error
    }
  }

  // Check if email should be sent based on preferences
  private shouldSendEmail(notification: any, preferences: any): boolean {
    if (!preferences.emailEnabled) return false
    
    // Check category preferences
    switch (notification.category) {
      case 'BILLS':
        if (!preferences.billNotifications) return false
        break
      case 'MESSAGES':
        if (!preferences.messageNotifications) return false
        break
      case 'FAMILY':
        if (!preferences.familyNotifications) return false
        break
      case 'SYSTEM':
        if (!preferences.systemNotifications) return false
        break
    }

    // Check priority preferences
    switch (notification.priority) {
      case 'CRITICAL':
        if (!preferences.criticalNotifications) return false
        break
      case 'HIGH':
        if (!preferences.highNotifications) return false
        break
      case 'MEDIUM':
        if (!preferences.mediumNotifications) return false
        break
      case 'LOW':
        if (!preferences.lowNotifications) return false
        break
    }

    // Check quiet hours if enabled
    if (preferences.quietHoursEnabled) {
      const now = new Date()
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
      
      if (currentTime >= preferences.quietHoursStart || currentTime <= preferences.quietHoursEnd) {
        // Only send critical notifications during quiet hours
        return notification.priority === 'CRITICAL'
      }
    }

    return true
  }

  // Send email notification
  private async sendEmailNotification(notification: any) {
    try {
      const userName = notification.user.firstName || notification.user.email.split('@')[0]
      
      await sendNotificationEmail({
        to: notification.user.email,
        userName,
        notification: {
          title: notification.title,
          message: notification.message,
          priority: notification.priority,
          category: notification.category,
          actionUrl: notification.actionUrl ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${notification.actionUrl}` : undefined,
          actionText: notification.actionText,
          metadata: notification.metadata
        }
      })

      // Update notification to mark email as sent
      await prisma.notification.update({
        where: { id: notification.id },
        data: {
          emailSent: true,
          emailSentAt: new Date()
        }
      })

      console.log(`Email notification sent to ${notification.user.email}`)
    } catch (error) {
      console.error('Error sending email notification:', error)
      // Don't throw error to avoid breaking notification creation
    }
  }

  // Get user notification preferences
  private async getUserNotificationPreferences(userId: string) {
    return await prisma.notificationPreference.findUnique({
      where: { userId }
    })
  }

  // Cleanup expired notifications
  async cleanupExpiredNotifications() {
    try {
      const result = await prisma.notification.deleteMany({
        where: {
          expiresAt: {
            lt: new Date()
          }
        }
      })

      console.log(`Cleaned up ${result.count} expired notifications`)
      return result.count
    } catch (error) {
      console.error('Error cleaning up expired notifications:', error)
      throw error
    }
  }
}

export const notificationService = new NotificationService()