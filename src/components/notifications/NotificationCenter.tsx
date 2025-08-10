'use client'

import { useState, useEffect } from 'react'
import { Bell, Check, CheckCheck, Archive, X, Settings, Filter, Clock } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { useUser } from '@clerk/nextjs'
import toast from 'react-hot-toast'

interface Notification {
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

interface NotificationResponse {
  notifications: Notification[]
  total: number
  unreadCount: number
  hasMore: boolean
}

interface NotificationCenterProps {
  isOpen: boolean
  onClose: () => void
}

const PRIORITY_COLORS = {
  LOW: 'text-gray-600 bg-gray-100',
  MEDIUM: 'text-blue-600 bg-blue-100',
  HIGH: 'text-orange-600 bg-orange-100',
  CRITICAL: 'text-red-600 bg-red-100',
}

const CATEGORY_ICONS = {
  BILLS: '💳',
  PAYMENTS: '💰',
  MESSAGES: '💬',
  FAMILY: '👥',
  SYSTEM: '⚙️',
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { user } = useUser()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [filter, setFilter] = useState<'all' | 'unread' | 'archived'>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [selectedNotifications, setSelectedNotifications] = useState<Set<string>>(new Set())
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    if (isOpen && user) {
      fetchNotifications()
    }
  }, [isOpen, user, filter, categoryFilter])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      
      const params = new URLSearchParams({
        limit: '50',
        offset: '0'
      })
      
      if (filter === 'unread') {
        params.append('isRead', 'false')
        params.append('isArchived', 'false') // Exclude archived from unread
      } else if (filter === 'archived') {
        params.append('isArchived', 'true')
      } else {
        // For 'all' filter, exclude archived notifications
        params.append('isArchived', 'false')
      }
      
      if (categoryFilter) params.append('category', categoryFilter)

      const response = await fetch(`/api/notifications?${params}`)
      if (!response.ok) throw new Error('Failed to fetch notifications')
      
      const data: NotificationResponse = await response.json()
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
    } catch (error) {
      console.error('Error fetching notifications:', error)
      toast.error('Failed to fetch notifications')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationIds: string[]) => {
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
      toast.success('Marked as read')
    } catch (error) {
      console.error('Error marking as read:', error)
      toast.error('Failed to mark as read')
    }
  }

  const markAsUnread = async (notificationIds: string[]) => {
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
      toast.success('Marked as unread')
    } catch (error) {
      console.error('Error marking as unread:', error)
      toast.error('Failed to mark as unread')
    }
  }

  const archiveNotifications = async (notificationIds: string[]) => {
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
      
      if (filter === 'archived') {
        // If viewing archived, update the notifications
        setNotifications(prev => 
          prev.map(n => 
            notificationIds.includes(n.id) 
              ? { ...n, isArchived: true }
              : n
          )
        )
      } else {
        // If not viewing archived, remove them from view
        setNotifications(prev => 
          prev.filter(n => !notificationIds.includes(n.id))
        )
      }
      
      toast.success('Archived successfully')
    } catch (error) {
      console.error('Error archiving:', error)
      toast.error('Failed to archive')
    }
  }

  const deleteNotifications = async (notificationIds: string[]) => {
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
      
      toast.success('Deleted successfully')
    } catch (error) {
      console.error('Error deleting:', error)
      toast.error('Failed to delete')
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read if not already
    if (!notification.isRead) {
      markAsRead([notification.id])
    }

    // Don't navigate for family invitations - they have custom buttons
    if (notification.type === 'FAMILY_INVITATION' && notification.metadata?.membershipId) {
      return
    }

    // Navigate to action URL if provided
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl
    }
  }

  const handleAcceptInvitation = async (membershipId: string, notificationId: string) => {
    try {
      console.log('Accepting invitation with membershipId:', membershipId)
      
      const response = await fetch(`/api/family/memberships/${membershipId}/accept`, {
        method: 'POST'
      })

      console.log('Accept response status:', response.status)
      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Accept invitation error:', errorData)
        throw new Error(errorData.error || 'Failed to accept invitation')
      }

      toast.success('Family invitation accepted!')
      
      // Archive the notification since it's been acted upon
      await archiveNotifications([notificationId])
      
      // Refresh notifications to remove it from view
      fetchNotifications()
    } catch (error) {
      console.error('Error accepting invitation:', error)
      toast.error('Failed to accept invitation')
    }
  }

  const handleDeclineInvitation = async (membershipId: string, notificationId: string) => {
    try {
      const response = await fetch(`/api/family/memberships/${membershipId}/decline`, {
        method: 'POST'
      })

      if (!response.ok) throw new Error('Failed to decline invitation')

      toast.success('Family invitation declined')
      
      // Archive the notification since it's been acted upon
      await archiveNotifications([notificationId])
      
      // Refresh notifications to remove it from view
      fetchNotifications()
    } catch (error) {
      console.error('Error declining invitation:', error)
      toast.error('Failed to decline invitation')
    }
  }

  const handleSelectAll = () => {
    if (selectedNotifications.size === notifications.length) {
      setSelectedNotifications(new Set())
    } else {
      setSelectedNotifications(new Set(notifications.map(n => n.id)))
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return '🚨'
      case 'HIGH': return '⚠️'
      case 'MEDIUM': return '📌'
      case 'LOW': return '📋'
      default: return '📌'
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold">Notifications</h2>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b space-y-3">
          <div className="flex space-x-2">
            {(['all', 'unread', 'archived'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 text-sm rounded-full border ${
                  filter === f 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="">All Categories</option>
              <option value="BILLS">Bills</option>
              <option value="PAYMENTS">Payments</option>
              <option value="MESSAGES">Messages</option>
              <option value="FAMILY">Family</option>
              <option value="SYSTEM">System</option>
            </select>
          </div>

          {/* Bulk Actions */}
          {selectedNotifications.size > 0 && (
            <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">
                {selectedNotifications.size} selected
              </span>
              <button
                onClick={() => markAsRead(Array.from(selectedNotifications))}
                className="text-xs bg-blue-600 text-white px-2 py-1 rounded"
              >
                Mark Read
              </button>
              <button
                onClick={() => archiveNotifications(Array.from(selectedNotifications))}
                className="text-xs bg-gray-600 text-white px-2 py-1 rounded"
              >
                Archive
              </button>
              <button
                onClick={() => deleteNotifications(Array.from(selectedNotifications))}
                className="text-xs bg-red-600 text-white px-2 py-1 rounded"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No notifications found</p>
            </div>
          ) : (
            <div className="space-y-1">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-l-4 hover:bg-gray-50 cursor-pointer ${
                    notification.isRead ? 'bg-white' : 'bg-blue-50 border-l-blue-500'
                  } ${
                    notification.priority === 'CRITICAL' ? 'border-l-red-500' :
                    notification.priority === 'HIGH' ? 'border-l-orange-500' :
                    notification.priority === 'MEDIUM' ? 'border-l-blue-500' :
                    'border-l-gray-300'
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedNotifications.has(notification.id)}
                      onChange={(e) => {
                        e.stopPropagation()
                        const newSelected = new Set(selectedNotifications)
                        if (e.target.checked) {
                          newSelected.add(notification.id)
                        } else {
                          newSelected.delete(notification.id)
                        }
                        setSelectedNotifications(newSelected)
                      }}
                      className="mt-1"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-lg">
                          {CATEGORY_ICONS[notification.category as keyof typeof CATEGORY_ICONS]}
                        </span>
                        <span className="text-sm">
                          {getPriorityIcon(notification.priority)}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${PRIORITY_COLORS[notification.priority]}`}>
                          {notification.priority.toLowerCase()}
                        </span>
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                      
                      <h3 className="font-medium text-gray-900 mb-1">
                        {notification.title}
                      </h3>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {notification.message}
                      </p>

                      {/* Context Information */}
                      {notification.senior && (
                        <p className="text-xs text-gray-500 mb-1">
                          👤 {notification.senior.name}
                        </p>
                      )}
                      {notification.bill && (
                        <p className="text-xs text-gray-500 mb-1">
                          💳 {notification.bill.name} - ${notification.bill.amount}
                        </p>
                      )}
                      {notification.relatedMessage && (
                        <p className="text-xs text-gray-500 mb-1">
                          💬 {notification.relatedMessage.sender.firstName} {notification.relatedMessage.sender.lastName}
                        </p>
                      )}

                      {/* Family invitation actions */}
                      {notification.type === 'FAMILY_INVITATION' && notification.metadata?.membershipId && (
                        <div className="flex space-x-2 mt-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleAcceptInvitation(notification.metadata.membershipId, notification.id)
                            }}
                            className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                          >
                            Accept
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeclineInvitation(notification.metadata.membershipId, notification.id)
                            }}
                            className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                          >
                            Decline
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                        </span>
                        
                        <div className="flex items-center space-x-1">
                          {notification.scheduledFor && (
                            <Clock className="w-3 h-3 text-gray-400" />
                          )}
                          {notification.actionText && !notification.metadata?.membershipId && (
                            <span className="text-xs text-blue-600 font-medium">
                              {notification.actionText}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Select All */}
        {notifications.length > 0 && (
          <div className="p-4 border-t">
            <button
              onClick={handleSelectAll}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {selectedNotifications.size === notifications.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}