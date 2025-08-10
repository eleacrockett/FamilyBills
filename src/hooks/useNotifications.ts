'use client'

import { useState, useEffect, useCallback } from 'react'
import { useUser } from '@clerk/nextjs'

export interface Notification {
  id: string
  type: string
  category: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  title: string
  message: string
  actionUrl?: string
  actionText?: string
  metadata?: Record<string, any>
  isRead: boolean
  isArchived: boolean
  createdAt: string
  scheduledFor?: string
  expiresAt?: string
  senior?: { name: string }
  bill?: { name: string; amount: number }
  relatedMessage?: { 
    content: string
    sender: { firstName: string; lastName: string }
  }
}

export interface NotificationPreferences {
  id: string
  emailEnabled: boolean
  emailDigestEnabled: boolean
  emailDigestFrequency: 'IMMEDIATE' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'NEVER'
  quietHoursEnabled: boolean
  quietHoursStart: string
  quietHoursEnd: string
  timezone: string
  billNotifications: boolean
  messageNotifications: boolean
  systemNotifications: boolean
  familyNotifications: boolean
  criticalNotifications: boolean
  highNotifications: boolean
  mediumNotifications: boolean
  lowNotifications: boolean
}

export function useNotifications() {
  const { user } = useUser()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)

  const fetchNotifications = useCallback(async (options?: {
    limit?: number
    offset?: number
    category?: string
    isRead?: boolean
    priority?: string
  }) => {
    if (!user) return

    try {
      setLoading(true)
      
      const params = new URLSearchParams({
        limit: String(options?.limit || 50),
        offset: String(options?.offset || 0)
      })
      
      if (options?.category) params.append('category', options.category)
      if (options?.isRead !== undefined) params.append('isRead', String(options.isRead))
      if (options?.priority) params.append('priority', options.priority)

      const response = await fetch(`/api/notifications?${params}`)
      if (!response.ok) throw new Error('Failed to fetch notifications')
      
      const data = await response.json()
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
      
      return data
    } catch (error) {
      console.error('Error fetching notifications:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [user])

  const fetchPreferences = useCallback(async () => {
    if (!user) return

    try {
      const response = await fetch('/api/notifications/preferences')
      if (!response.ok) throw new Error('Failed to fetch preferences')
      
      const data = await response.json()
      setPreferences(data)
      return data
    } catch (error) {
      console.error('Error fetching preferences:', error)
      throw error
    }
  }, [user])

  const createNotification = useCallback(async (notificationData: {
    type: string
    category: string
    priority?: string
    title: string
    message: string
    actionUrl?: string
    actionText?: string
    metadata?: Record<string, any>
    seniorId?: string
    billId?: string
    messageId?: string
    scheduledFor?: string
    expiresAt?: string
  }) => {
    if (!user) throw new Error('User not authenticated')

    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notificationData)
      })

      if (!response.ok) throw new Error('Failed to create notification')
      
      const notification = await response.json()
      
      // Update local state
      setNotifications(prev => [notification, ...prev])
      if (!notification.isRead) {
        setUnreadCount(prev => prev + 1)
      }
      
      return notification
    } catch (error) {
      console.error('Error creating notification:', error)
      throw error
    }
  }, [user])

  const markAsRead = useCallback(async (notificationIds: string[]) => {
    try {
      const response = await fetch('/api/notifications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds,
          action: 'markRead'
        })
      })

      if (!response.ok) throw new Error('Failed to mark as read')
      
      setNotifications(prev => 
        prev.map(n => 
          notificationIds.includes(n.id) 
            ? { ...n, isRead: true }
            : n
        )
      )
      setUnreadCount(prev => Math.max(0, prev - notificationIds.length))
      
      return true
    } catch (error) {
      console.error('Error marking as read:', error)
      throw error
    }
  }, [])

  const markAsUnread = useCallback(async (notificationIds: string[]) => {
    try {
      const response = await fetch('/api/notifications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds,
          action: 'markUnread'
        })
      })

      if (!response.ok) throw new Error('Failed to mark as unread')
      
      setNotifications(prev => 
        prev.map(n => 
          notificationIds.includes(n.id) 
            ? { ...n, isRead: false }
            : n
        )
      )
      setUnreadCount(prev => prev + notificationIds.length)
      
      return true
    } catch (error) {
      console.error('Error marking as unread:', error)
      throw error
    }
  }, [])

  const archiveNotifications = useCallback(async (notificationIds: string[]) => {
    try {
      const response = await fetch('/api/notifications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds,
          action: 'archive'
        })
      })

      if (!response.ok) throw new Error('Failed to archive')
      
      setNotifications(prev => 
        prev.map(n => 
          notificationIds.includes(n.id) 
            ? { ...n, isArchived: true }
            : n
        )
      )
      
      return true
    } catch (error) {
      console.error('Error archiving:', error)
      throw error
    }
  }, [])

  const deleteNotifications = useCallback(async (notificationIds: string[]) => {
    try {
      const response = await fetch('/api/notifications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds,
          action: 'delete'
        })
      })

      if (!response.ok) throw new Error('Failed to delete')
      
      setNotifications(prev => 
        prev.filter(n => !notificationIds.includes(n.id))
      )
      
      return true
    } catch (error) {
      console.error('Error deleting:', error)
      throw error
    }
  }, [])

  const updatePreferences = useCallback(async (updates: Partial<Omit<NotificationPreferences, 'id'>>) => {
    try {
      const response = await fetch('/api/notifications/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (!response.ok) throw new Error('Failed to update preferences')
      
      const updatedPreferences = await response.json()
      setPreferences(updatedPreferences)
      
      return updatedPreferences
    } catch (error) {
      console.error('Error updating preferences:', error)
      throw error
    }
  }, [])

  // Auto-fetch notifications when user is available
  useEffect(() => {
    if (user) {
      fetchNotifications()
      fetchPreferences()
    }
  }, [user, fetchNotifications, fetchPreferences])

  return {
    notifications,
    unreadCount,
    loading,
    preferences,
    fetchNotifications,
    createNotification,
    markAsRead,
    markAsUnread,
    archiveNotifications,
    deleteNotifications,
    updatePreferences,
    refetch: fetchNotifications
  }
}