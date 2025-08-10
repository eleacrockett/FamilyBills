import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendInvitationEmail({
  to,
  inviterName,
  inviterEmail,
  seniorName,
  role,
  inviteUrl,
  expiresAt
}: {
  to: string
  inviterName: string
  inviterEmail: string
  seniorName: string
  role: string
  inviteUrl: string
  expiresAt: Date
}) {
  const roleDescription = {
    'OWNER': 'Full access to manage everything',
    'ADMIN': 'Can manage bills and payments, invite others',
    'CONTRIBUTOR': 'Can add/edit bills and make payments',
    'VIEWER': 'Read-only access to bills and information'
  }[role] || 'Family member access'

  const emailHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Family Care Invitation</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
          .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 30px 40px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; }
          .header p { margin: 10px 0 0 0; opacity: 0.9; font-size: 16px; }
          .content { padding: 40px; }
          .invitation-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin: 24px 0; }
          .senior-name { font-size: 24px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
          .inviter { color: #64748b; margin-bottom: 16px; }
          .role-badge { display: inline-block; background: #dbeafe; color: #1e40af; padding: 6px 12px; border-radius: 20px; font-size: 14px; font-weight: 500; margin-bottom: 8px; }
          .role-description { color: #64748b; font-size: 14px; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 20px 0; }
          .cta-button:hover { background: linear-gradient(135deg, #2563eb, #1e40af); }
          .features { margin: 24px 0; }
          .feature { display: flex; align-items: center; margin-bottom: 12px; }
          .feature-icon { width: 20px; height: 20px; margin-right: 12px; color: #10b981; }
          .footer { background: #f8fafc; padding: 24px 40px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 14px; }
          .expires { background: #fef3c7; border: 1px solid #fbbf24; color: #92400e; padding: 12px; border-radius: 6px; font-size: 14px; margin: 16px 0; }
          @media (max-width: 600px) { .container { margin: 10px; } .header, .content, .footer { padding: 24px; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏠 Family Care Invitation</h1>
            <p>You've been invited to help manage a loved one's care</p>
          </div>
          
          <div class="content">
            <p>Hi there!</p>
            
            <p><strong>${inviterName}</strong> has invited you to join their family care team for:</p>
            
            <div class="invitation-card">
              <div class="senior-name">${seniorName}</div>
              <div class="inviter">Invited by ${inviterName} (${inviterEmail})</div>
              
              <div class="role-badge">${role.toLowerCase()} access</div>
              <div class="role-description">${roleDescription}</div>
            </div>
            
            <div class="expires">
              ⏰ This invitation expires on ${expiresAt.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${inviteUrl}" class="cta-button">Accept Invitation & Join Family</a>
            </div>
            
            <div class="features">
              <p><strong>As a family member, you'll be able to:</strong></p>
              <div class="feature">
                <span class="feature-icon">✓</span>
                <span>View and manage ${seniorName}'s bills and payments</span>
              </div>
              <div class="feature">
                <span class="feature-icon">✓</span>
                <span>Communicate with other family members</span>
              </div>
              <div class="feature">
                <span class="feature-icon">✓</span>
                <span>Track payment history and spending trends</span>
              </div>
              <div class="feature">
                <span class="feature-icon">✓</span>
                <span>Receive notifications about upcoming bills</span>
              </div>
            </div>
            
            <p>If you don't already have an account, you'll be able to create one when you accept the invitation.</p>
            
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 32px 0;">
            
            <p style="color: #64748b; font-size: 14px;">
              If you're unable to click the button above, copy and paste this link into your browser:<br>
              <a href="${inviteUrl}" style="color: #3b82f6; word-break: break-all;">${inviteUrl}</a>
            </p>
          </div>
          
          <div class="footer">
            <p>This invitation was sent by FamilyBills to help families manage care for their loved ones.</p>
            <p>If you received this email by mistake, you can safely ignore it.</p>
          </div>
        </div>
      </body>
    </html>
  `

  const emailText = `
Family Care Invitation

Hi there!

${inviterName} has invited you to join their family care team for ${seniorName}.

Your Role: ${role.toLowerCase()} access
${roleDescription}

To accept this invitation, please visit:
${inviteUrl}

This invitation expires on ${expiresAt.toLocaleDateString()}.

As a family member, you'll be able to:
- View and manage ${seniorName}'s bills and payments
- Communicate with other family members
- Track payment history and spending trends
- Receive notifications about upcoming bills

If you don't already have an account, you'll be able to create one when you accept the invitation.

---
This invitation was sent by FamilyBills to help families manage care for their loved ones.
If you received this email by mistake, you can safely ignore it.
  `

  try {
    const { data, error } = await resend.emails.send({
      from: 'FamilyBills <onboarding@resend.dev>',
      to: [to],
      subject: `You've been invited to help manage ${seniorName}'s care`,
      html: emailHtml,
      text: emailText,
      reply_to: inviterEmail
    })

    if (error) {
      console.error('Resend API error:', error)
      throw new Error(`Failed to send email: ${error.message}`)
    }

    return { success: true, emailId: data?.id }
  } catch (error) {
    console.error('Email sending error:', error)
    throw error
  }
}

export async function sendNotificationEmail({
  to,
  userName,
  notification
}: {
  to: string
  userName: string
  notification: {
    title: string
    message: string
    priority: string
    category: string
    actionUrl?: string
    actionText?: string
    metadata?: Record<string, any>
  }
}) {
  const priorityColors = {
    'CRITICAL': '#dc2626',
    'HIGH': '#ea580c',
    'MEDIUM': '#2563eb',
    'LOW': '#6b7280'
  }

  const priorityEmojis = {
    'CRITICAL': '🚨',
    'HIGH': '⚠️',
    'MEDIUM': '📌',
    'LOW': '📋'
  }

  const categoryEmojis = {
    'BILLS': '💳',
    'PAYMENTS': '💰',
    'MESSAGES': '💬',
    'FAMILY': '👥',
    'SYSTEM': '⚙️'
  }

  const priorityColor = priorityColors[notification.priority as keyof typeof priorityColors] || '#2563eb'
  const priorityEmoji = priorityEmojis[notification.priority as keyof typeof priorityEmojis] || '📌'
  const categoryEmoji = categoryEmojis[notification.category as keyof typeof categoryEmojis] || '📋'

  const emailHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>FamilyBills Notification</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
          .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 30px 40px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 600; }
          .header p { margin: 10px 0 0 0; opacity: 0.9; font-size: 16px; }
          .content { padding: 40px; }
          .notification-card { background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid ${priorityColor}; border-radius: 8px; padding: 24px; margin: 24px 0; }
          .priority-badge { display: inline-flex; align-items: center; background: ${priorityColor}20; color: ${priorityColor}; padding: 6px 12px; border-radius: 20px; font-size: 14px; font-weight: 500; margin-bottom: 16px; }
          .notification-title { font-size: 20px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
          .notification-message { color: #64748b; margin-bottom: 20px; font-size: 16px; line-height: 1.5; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 20px 0; }
          .cta-button:hover { background: linear-gradient(135deg, #2563eb, #1e40af); }
          .metadata { background: #f1f5f9; padding: 16px; border-radius: 6px; margin: 16px 0; }
          .metadata-item { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
          .metadata-item:last-child { margin-bottom: 0; }
          .metadata-label { color: #64748b; font-weight: 500; }
          .metadata-value { color: #1e293b; font-weight: 600; }
          .footer { background: #f8fafc; padding: 24px 40px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 14px; }
          @media (max-width: 600px) { .container { margin: 10px; } .header, .content, .footer { padding: 24px; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏠 FamilyBills</h1>
            <p>Notification Update</p>
          </div>
          
          <div class="content">
            <p>Hi ${userName}!</p>
            
            <div class="notification-card">
              <div class="priority-badge">
                <span style="margin-right: 8px;">${priorityEmoji}</span>
                ${notification.priority.toLowerCase()} priority
              </div>
              
              <div class="notification-title">
                ${categoryEmoji} ${notification.title}
              </div>
              
              <div class="notification-message">
                ${notification.message}
              </div>

              ${notification.metadata && Object.keys(notification.metadata).length > 0 ? `
                <div class="metadata">
                  ${Object.entries(notification.metadata).map(([key, value]) => `
                    <div class="metadata-item">
                      <span class="metadata-label">${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</span>
                      <span class="metadata-value">${value}</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}

              ${notification.actionUrl && notification.actionText ? `
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${notification.actionUrl}" class="cta-button">${notification.actionText}</a>
                </div>
              ` : ''}
            </div>
            
            <p style="color: #64748b; font-size: 14px; margin-top: 32px;">
              You received this notification because you have email notifications enabled for ${notification.category.toLowerCase()} updates.
              You can manage your notification preferences in your account settings.
            </p>
          </div>
          
          <div class="footer">
            <p>This notification was sent by FamilyBills to help you stay informed about your family's care management.</p>
            <p>If you no longer wish to receive these emails, you can update your notification preferences in your account.</p>
          </div>
        </div>
      </body>
    </html>
  `

  const emailText = `
FamilyBills Notification

Hi ${userName}!

${priorityEmoji} ${notification.title} (${notification.priority.toLowerCase()} priority)

${notification.message}

${notification.metadata && Object.keys(notification.metadata).length > 0 ? 
  Object.entries(notification.metadata).map(([key, value]) => 
    `${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value}`
  ).join('\n') + '\n'
  : ''
}

${notification.actionUrl ? `Take action: ${notification.actionUrl}` : ''}

---
This notification was sent by FamilyBills to help you stay informed about your family's care management.
You can manage your notification preferences in your account settings.
  `

  try {
    const { data, error } = await resend.emails.send({
      from: 'FamilyBills <notifications@resend.dev>',
      to: [to],
      subject: `${priorityEmoji} ${notification.title}`,
      html: emailHtml,
      text: emailText
    })

    if (error) {
      console.error('Resend API error:', error)
      throw new Error(`Failed to send notification email: ${error.message}`)
    }

    return { success: true, emailId: data?.id }
  } catch (error) {
    console.error('Notification email sending error:', error)
    throw error
  }
}