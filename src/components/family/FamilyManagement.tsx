"use client"

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Users, UserPlus, Mail, Shield, Eye, Edit, Crown, Trash2 } from 'lucide-react'
import { FamilyMembership } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

interface FamilyManagementProps {
  seniorId: string
  seniorName: string
}

interface EmailInvitation {
  id: string
  email: string
  role: string
  status: string
  expiresAt: string
  createdAt: string
  inviter: {
    firstName: string | null
    lastName: string | null
    email: string
  }
}

export function FamilyManagement({ seniorId, seniorName }: FamilyManagementProps) {
  const { user } = useUser()
  const [familyMembers, setFamilyMembers] = useState<FamilyMembership[]>([])
  const [emailInvitations, setEmailInvitations] = useState<EmailInvitation[]>([])
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'CONTRIBUTOR' | 'VIEWER'>('VIEWER')
  const [loading, setLoading] = useState(false)
  const [showInviteDialog, setShowInviteDialog] = useState(false)

  useEffect(() => {
    loadFamilyMembers()
    loadEmailInvitations()
  }, [seniorId])

  const loadFamilyMembers = async () => {
    try {
      const response = await fetch(`/api/family/${seniorId}`)
      if (response.ok) {
        const data = await response.json()
        setFamilyMembers(data)
      }
    } catch (error) {
      console.error('Failed to load family members:', error)
    }
  }

  const loadEmailInvitations = async () => {
    try {
      const response = await fetch(`/api/family/${seniorId}/email-invitations`)
      if (response.ok) {
        const data = await response.json()
        setEmailInvitations(data)
      }
    } catch (error) {
      console.error('Failed to load email invitations:', error)
    }
  }

  const inviteFamilyMember = async () => {
    if (!inviteEmail.trim()) return

    setLoading(true)
    console.log('Inviting family member:', { email: inviteEmail, seniorId, role: inviteRole })
    
    try {
      const response = await fetch('/api/family/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail,
          seniorId,
          role: inviteRole
        })
      })
      
      console.log('Invite response status:', response.status, response.statusText)

      if (response.ok) {
        const result = await response.json()
        
        if (result.type === 'membership') {
          toast.success('Invitation sent! The user will see the invitation when they log in.')
        } else if (result.type === 'email_invitation') {
          // Copy the invite URL to clipboard
          navigator.clipboard.writeText(result.inviteUrl).then(() => {
            toast.success(`${result.message}\n\nInvite link copied to clipboard!`, {
              duration: 5000,
            })
          }).catch(() => {
            toast.success(`${result.message}\n\nInvite link: ${result.inviteUrl}`, {
              duration: 7000,
            })
          })
        }
        
        loadFamilyMembers()
        loadEmailInvitations()
        setInviteEmail('')
        setInviteRole('VIEWER')
        setShowInviteDialog(false)
      } else {
        let errorMessage = `Failed to send invitation (${response.status})`
        try {
          const error = await response.json()
          console.error('Invite error:', error)
          errorMessage = error.error || errorMessage
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError)
          console.error('Raw response status:', response.status, response.statusText)
        }
        toast.error(errorMessage)
      }
    } catch (error) {
      console.error('Failed to invite family member:', error)
      toast.error('Failed to send invitation')
    } finally {
      setLoading(false)
    }
  }

  const removeFamilyMember = async (membershipId: string, memberName: string) => {
    const removePromise = new Promise(async (resolve, reject) => {
      try {
        const response = await fetch('/api/family/remove', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            membershipId,
            seniorId
          })
        })

        if (response.ok) {
          loadFamilyMembers()
          resolve('Family member removed successfully')
        } else {
          const error = await response.json()
          reject(new Error(error.error || 'Failed to remove family member'))
        }
      } catch (error) {
        console.error('Failed to remove family member:', error)
        reject(new Error('Failed to remove family member'))
      }
    })

    toast.promise(removePromise, {
      loading: `Removing ${memberName}...`,
      success: 'Family member removed successfully!',
      error: (err) => err.message,
    })
  }

  const removeEmailInvitation = async (invitationId: string, email: string) => {
    const removePromise = new Promise(async (resolve, reject) => {
      try {
        const response = await fetch(`/api/email-invitations/${invitationId}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          loadEmailInvitations()
          resolve('Email invitation removed successfully')
        } else {
          const error = await response.json()
          reject(new Error(error.error || 'Failed to remove email invitation'))
        }
      } catch (error) {
        console.error('Failed to remove email invitation:', error)
        reject(new Error('Failed to remove email invitation'))
      }
    })

    toast.promise(removePromise, {
      loading: `Removing invitation for ${email}...`,
      success: 'Email invitation removed successfully!',
      error: (err) => err.message,
    })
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'OWNER': return 'bg-yellow-100 text-yellow-800'
      case 'ADMIN': return 'bg-blue-100 text-blue-800'
      case 'CONTRIBUTOR': return 'bg-green-100 text-green-800'
      case 'VIEWER': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'bg-green-100 text-green-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'DECLINED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const currentUserRole = familyMembers.find(member => member.userId === user?.id)?.role
  // Allow invites if user is admin/owner role OR if no family members/invitations exist (first user)
  const canInvite = (currentUserRole === 'OWNER' || currentUserRole === 'ADMIN') || 
                   (familyMembers.length === 0 && emailInvitations.length === 0)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Family Access for {seniorName}
          </CardTitle>
          {canInvite && (
            <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Family Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite Family Member</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email Address</label>
                    <Input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Enter email address"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      They must already have an account to receive invitations
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Role</label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as any)}
                      className="w-full mt-1 px-3 py-2 border rounded-md"
                    >
                      <option value="VIEWER">Viewer - Read-only access</option>
                      <option value="CONTRIBUTOR">Contributor - Can edit bills and make payments</option>
                      <option value="ADMIN">Admin - Can manage bills and invite others</option>
                    </select>
                  </div>
                  
                  <Button 
                    onClick={inviteFamilyMember}
                    disabled={loading || !inviteEmail.trim()}
                    className="w-full"
                  >
                    {loading ? 'Sending...' : 'Send Invitation'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {familyMembers.length === 0 && emailInvitations.length === 0 ? (
          <div className="text-center py-8 space-y-4">
            <div className="text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium">No family members yet</p>
              <p className="text-sm">You can invite family members to help manage {seniorName}'s bills and care.</p>
            </div>
            {canInvite && (
              <div className="bg-blue-50 p-4 rounded-lg mt-4">
                <h4 className="font-medium text-blue-900 mb-2">Get Started:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Invite siblings or other family members by email</li>
                  <li>• Set permissions: Admin (full access) or Viewer (read-only)</li>
                  <li>• They must already have a FamilyBills account to accept</li>
                </ul>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Family Members */}
            {familyMembers.map((member) => (
            <div key={member.id} className="flex items-center gap-3 p-3 border rounded-lg">
              <Avatar className="h-10 w-10">
                <AvatarImage src={member.user.imageUrl} />
                <AvatarFallback>
                  {member.user.firstName?.[0]}{member.user.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {(member.user.firstName && member.user.lastName) 
                      ? `${member.user.firstName} ${member.user.lastName}`
                      : member.user.email ? member.user.email.split('@')[0] : 'Unknown User'
                    }
                  </span>
                  {member.userId === user?.id && (
                    <Badge variant="outline" className="text-xs">You</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500">{member.user.email}</p>
                {member.status === 'PENDING' && (
                  <p className="text-xs text-amber-600">
                    Invited {formatDistanceToNow(new Date(member.invitedAt), { addSuffix: true })}
                  </p>
                )}
                {member.acceptedAt && (
                  <p className="text-xs text-green-600">
                    Joined {formatDistanceToNow(new Date(member.acceptedAt), { addSuffix: true })}
                  </p>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <Badge className={`text-xs ${getRoleColor(member.role)}`}>
                  <span className="flex items-center gap-1">
                    {getRoleIcon(member.role)}
                    {member.role.toLowerCase()}
                  </span>
                </Badge>
                <Badge className={`text-xs ${getStatusColor(member.status)}`}>
                  {member.status.toLowerCase()}
                </Badge>
                {canInvite && member.userId !== user?.id && member.role !== 'OWNER' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeFamilyMember(
                      member.id, 
                      member.user.firstName && member.user.lastName 
                        ? `${member.user.firstName} ${member.user.lastName}`
                        : member.user.email || 'this user'
                    )}
                    disabled={loading}
                    className="h-8 w-8 p-0"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                )}
              </div>
            </div>
            ))}

            {/* Email Invitations */}
            {emailInvitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center gap-3 p-3 border rounded-lg bg-blue-50 border-blue-200">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-blue-100">
                    <Mail className="h-5 w-5 text-blue-600" />
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{invitation.email}</span>
                    <Badge variant="outline" className="text-xs">Pending Email</Badge>
                  </div>
                  <p className="text-sm text-gray-500">
                    Invited {formatDistanceToNow(new Date(invitation.createdAt), { addSuffix: true })}
                  </p>
                  <p className="text-xs text-amber-600">
                    Expires {formatDistanceToNow(new Date(invitation.expiresAt), { addSuffix: true })}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${getRoleColor(invitation.role)}`}>
                    <span className="flex items-center gap-1">
                      {getRoleIcon(invitation.role)}
                      {invitation.role.toLowerCase()}
                    </span>
                  </Badge>
                  <Badge className="text-xs bg-yellow-100 text-yellow-800">
                    {invitation.status.toLowerCase()}
                  </Badge>
                  {canInvite && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeEmailInvitation(invitation.id, invitation.email)}
                      disabled={loading}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
      </CardContent>
    </Card>
  )
}