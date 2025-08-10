"use client"

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { UserPlus, Check, X, Users, Shield, Edit, Eye, Crown } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Invitation {
  id: string
  seniorId: string
  userId: string
  role: 'OWNER' | 'ADMIN' | 'CONTRIBUTOR' | 'VIEWER'
  invitedAt: string
  status: string
  senior: {
    id: string
    name: string
    relationship: string
  }
}

export function PendingInvitations() {
  const { user } = useUser()
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      loadInvitations()
    }
  }, [user])

  const loadInvitations = async () => {
    try {
      const response = await fetch('/api/family/invitations')
      if (response.ok) {
        const data = await response.json()
        setInvitations(data)
      }
    } catch (error) {
      console.error('Failed to load invitations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInvitation = async (invitationId: string, action: 'accept' | 'decline') => {
    setProcessingId(invitationId)
    try {
      const response = await fetch('/api/family/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId, action })
      })

      if (response.ok) {
        // Remove the invitation from the list
        setInvitations(prev => prev.filter(inv => inv.id !== invitationId))
        
        // If accepted, reload the page to show the new senior
        if (action === 'accept') {
          window.location.reload()
        }
      }
    } catch (error) {
      console.error('Failed to process invitation:', error)
    } finally {
      setProcessingId(null)
    }
  }

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'OWNER': return 'Full control and management'
      case 'ADMIN': return 'Can manage bills and invite others'
      case 'CONTRIBUTOR': return 'Can add/edit bills and make payments'
      case 'VIEWER': return 'View-only access'
      default: return 'Unknown role'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER': return <Crown className="h-4 w-4 text-yellow-600" />
      case 'ADMIN': return <Shield className="h-4 w-4 text-blue-600" />
      case 'CONTRIBUTOR': return <Edit className="h-4 w-4 text-green-600" />
      case 'VIEWER': return <Eye className="h-4 w-4 text-gray-600" />
      default: return <Users className="h-4 w-4" />
    }
  }

  if (loading) {
    return null
  }

  if (invitations.length === 0) {
    return null
  }

  return (
    <Alert className="mb-6 border-blue-200 bg-blue-50">
      <UserPlus className="h-4 w-4" />
      <AlertDescription>
        <div className="space-y-4">
          <p className="font-medium text-blue-900">
            You have {invitations.length} pending family {invitations.length === 1 ? 'invitation' : 'invitations'}
          </p>
          
          {invitations.map((invitation) => (
            <Card key={invitation.id} className="border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Family Invitation
                </CardTitle>
                <CardDescription>
                  Invited {formatDistanceToNow(new Date(invitation.invitedAt), { addSuffix: true })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">You've been invited to help manage:</p>
                  <p className="font-semibold text-lg">{invitation.senior.name}</p>
                  <p className="text-sm text-muted-foreground">{invitation.senior.relationship}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Your role will be:</span>
                  <Badge variant="outline" className="flex items-center gap-1">
                    {getRoleIcon(invitation.role)}
                    {invitation.role.toLowerCase()}
                  </Badge>
                </div>
                
                <p className="text-xs text-muted-foreground">
                  {getRoleDescription(invitation.role)}
                </p>
                
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleInvitation(invitation.id, 'accept')}
                    disabled={processingId === invitation.id}
                    className="flex-1"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleInvitation(invitation.id, 'decline')}
                    disabled={processingId === invitation.id}
                    className="flex-1"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Decline
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </AlertDescription>
    </Alert>
  )
}