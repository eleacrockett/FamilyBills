"use client"

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Users, Crown, Shield, Edit, Eye, Calendar, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface EmailInvitation {
  id: string
  email: string
  role: string
  status: string
  expiresAt: string
  senior: {
    firstName: string
    lastName: string
  }
  inviter: {
    firstName: string
    lastName: string
    email: string
  }
}

export default function InvitePage() {
  const params = useParams()
  const router = useRouter()
  const { user, isLoaded } = useUser()
  const token = params.token as string

  const [invitation, setInvitation] = useState<EmailInvitation | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    if (token) {
      loadInvitation()
    }
  }, [token])

  const loadInvitation = async () => {
    try {
      const response = await fetch(`/api/invite/${token}`)
      if (response.ok) {
        const data = await response.json()
        setInvitation(data)
        
        // Check if invitation is expired
        if (new Date() > new Date(data.expiresAt)) {
          setError('This invitation has expired.')
        }
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Invitation not found')
      }
    } catch (error) {
      console.error('Failed to load invitation:', error)
      setError('Failed to load invitation')
    } finally {
      setLoading(false)
    }
  }

  const acceptInvitation = async () => {
    if (!user || !invitation) return

    setAccepting(true)
    try {
      const response = await fetch(`/api/invite/${token}/accept`, {
        method: 'POST'
      })

      if (response.ok) {
        toast.success('Invitation accepted! You now have access to manage this senior\'s care.')
        router.push('/')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Failed to accept invitation')
      }
    } catch (error) {
      console.error('Failed to accept invitation:', error)
      toast.error('Failed to accept invitation')
    } finally {
      setAccepting(false)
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'OWNER': return 'bg-yellow-100 text-yellow-800'
      case 'ADMIN': return 'bg-blue-100 text-blue-800'
      case 'CONTRIBUTOR': return 'bg-green-100 text-green-800'
      case 'VIEWER': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'OWNER': return 'Full access to manage everything'
      case 'ADMIN': return 'Can manage bills and payments, invite others'
      case 'CONTRIBUTOR': return 'Can add/edit bills and make payments'
      case 'VIEWER': return 'Read-only access to bills and information'
      default: return 'Family member access'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto mb-4"></div>
            <p>Loading invitation...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-red-900">Invitation Error</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-4">{error}</p>
            <Link href="/">
              <Button variant="outline">Go to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <p>Invitation not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // If user is not loaded or not logged in, show sign up prompt
  if (!isLoaded || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle>Family Care Invitation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-gray-600 mb-2">
                You've been invited to help manage care for
              </p>
              <p className="font-semibold text-lg">
                {invitation.senior.firstName} {invitation.senior.lastName}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                by {invitation.inviter.firstName} {invitation.inviter.lastName}
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Your Role:</span>
                <Badge className={`${getRoleColor(invitation.role)}`}>
                  <span className="flex items-center gap-1">
                    {getRoleIcon(invitation.role)}
                    {invitation.role.toLowerCase()}
                  </span>
                </Badge>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {getRoleDescription(invitation.role)}
              </p>
            </div>

            <div className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Expires: {new Date(invitation.expiresAt).toLocaleDateString()}
            </div>

            <div className="space-y-2">
              <p className="text-sm text-center text-gray-600 mb-4">
                Please sign up or sign in to accept this invitation
              </p>
              <Link href={`/sign-up?redirect_url=${encodeURIComponent(window.location.pathname)}`} className="block">
                <Button className="w-full" size="lg">
                  Create Account & Accept Invitation
                </Button>
              </Link>
              <Link href={`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`} className="block">
                <Button variant="outline" className="w-full">
                  Sign In to Accept
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // User is logged in - show acceptance interface
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
            <CheckCircle className="h-6 w-6 text-green-600" />
          </div>
          <CardTitle>Accept Family Care Invitation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-gray-600 mb-2">
              You've been invited to help manage care for
            </p>
            <p className="font-semibold text-lg">
              {invitation.senior.firstName} {invitation.senior.lastName}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              by {invitation.inviter.firstName} {invitation.inviter.lastName} ({invitation.inviter.email})
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your Role:</span>
              <Badge className={`${getRoleColor(invitation.role)}`}>
                <span className="flex items-center gap-1">
                  {getRoleIcon(invitation.role)}
                  {invitation.role.toLowerCase()}
                </span>
              </Badge>
            </div>
            <p className="text-xs text-gray-600">
              {getRoleDescription(invitation.role)}
            </p>
          </div>

          <div className="text-xs text-gray-500 flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            Expires: {new Date(invitation.expiresAt).toLocaleDateString()}
          </div>

          <div className="space-y-2">
            <Button 
              onClick={acceptInvitation} 
              disabled={accepting}
              className="w-full" 
              size="lg"
            >
              {accepting ? 'Accepting...' : 'Accept Invitation'}
            </Button>
            <Link href="/" className="block">
              <Button variant="outline" className="w-full">
                Decline
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}