"use client"

import { useState, useEffect, useRef } from 'react'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Send, MessageCircle, AlertTriangle, AtSign, Trash2 } from 'lucide-react'
import { Message, FamilyMembership } from '@/lib/types'
import { useMentions, MentionSuggestion } from '@/hooks/useMentions'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

interface MessageCenterProps {
  seniorId?: string
  billId?: string
}

export function MessageCenter({ seniorId, billId }: MessageCenterProps) {
  const { user } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [familyMembers, setFamilyMembers] = useState<FamilyMembership[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [messageType, setMessageType] = useState<'GENERAL' | 'BILL_UPDATE' | 'PAYMENT' | 'REMINDER' | 'URGENT'>('GENERAL')
  const [priority, setPriority] = useState<'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL')
  const [loading, setLoading] = useState(false)
  const [cursorPosition, setCursorPosition] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    showSuggestions,
    suggestions,
    handleInputChange,
    selectMention,
    extractMentions,
    renderMessageWithMentions
  } = useMentions(familyMembers)

  useEffect(() => {
    loadMessages()
    if (seniorId) {
      loadFamilyMembers()
    }
  }, [seniorId, billId])

  const loadFamilyMembers = async () => {
    if (!seniorId) return
    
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

  const loadMessages = async () => {
    try {
      const params = new URLSearchParams()
      if (seniorId) params.append('seniorId', seniorId)
      if (billId) params.append('billId', billId)
      
      const response = await fetch(`/api/messages?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data)
      }
    } catch (error) {
      console.error('Failed to load messages:', error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !user) return

    setLoading(true)
    try {
      const mentionedUserIds = extractMentions(newMessage)
      
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage,
          seniorId,
          billId,
          messageType,
          priority,
          mentionedUserIds
        })
      })

      if (response.ok) {
        const message = await response.json()
        setMessages(prev => [message, ...prev])
        setNewMessage('')
        setMessageType('GENERAL')
        setPriority('NORMAL')
      } else {
        const error = await response.json()
        console.error('Message send error:', error)
        toast.error(error.error || `Failed to send message (${response.status})`)
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      toast.error('Failed to send message - please try again')
    } finally {
      setLoading(false)
    }
  }

  const deleteMessage = async (messageId: string) => {
    const deletePromise = new Promise(async (resolve, reject) => {
      try {
        const response = await fetch('/api/messages', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messageId })
        })

        if (response.ok) {
          setMessages(prev => prev.filter(m => m.id !== messageId))
          resolve('Message deleted successfully')
        } else {
          reject(new Error('Failed to delete message'))
        }
      } catch (error) {
        console.error('Failed to delete message:', error)
        reject(new Error('Failed to delete message'))
      }
    })

    toast.promise(deletePromise, {
      loading: 'Deleting message...',
      success: 'Message deleted successfully!',
      error: (err) => err.message,
    })
  }

  const handleMentionSelect = (suggestion: MentionSuggestion) => {
    const result = selectMention(suggestion, newMessage, cursorPosition)
    if (result) {
      setNewMessage(result.newValue)
      // Focus and set cursor position
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus()
          inputRef.current.setSelectionRange(result.newCursorPosition, result.newCursorPosition)
        }
      }, 0)
    }
  }

  const handleInputChangeWithMentions = (value: string) => {
    setNewMessage(value)
    if (inputRef.current) {
      const pos = inputRef.current.selectionStart || 0
      setCursorPosition(pos)
      handleInputChange(value, pos)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-100 text-red-800'
      case 'HIGH': return 'bg-orange-100 text-orange-800'
      case 'NORMAL': return 'bg-blue-100 text-blue-800'
      case 'LOW': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'URGENT': return <AlertTriangle className="h-4 w-4" />
      case 'BILL_UPDATE': return <MessageCircle className="h-4 w-4" />
      default: return <MessageCircle className="h-4 w-4" />
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Family Messages
          {seniorId && <Badge variant="outline">Senior Context</Badge>}
          {billId && <Badge variant="outline">Bill Context</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Message Composition */}
        <div className="space-y-3 p-4 border rounded-lg bg-gray-50 relative">
          <div className="flex gap-2">
            <select
              value={messageType}
              onChange={(e) => setMessageType(e.target.value as any)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="GENERAL">General</option>
              <option value="BILL_UPDATE">Bill Update</option>
              <option value="PAYMENT">Payment</option>
              <option value="REMINDER">Reminder</option>
              <option value="URGENT">Urgent</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
          
          <div className="relative">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={newMessage}
                  onChange={(e) => handleInputChangeWithMentions(e.target.value)}
                  placeholder="Type your message... (use @ to mention family members)"
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && !showSuggestions && sendMessage()}
                  onSelect={(e) => {
                    const target = e.target as HTMLInputElement
                    setCursorPosition(target.selectionStart || 0)
                  }}
                  className="flex-1"
                />
                <div className="absolute right-2 top-2 text-gray-400">
                  <AtSign className="h-4 w-4" />
                </div>
              </div>
              <Button 
                onClick={sendMessage} 
                disabled={loading || !newMessage.trim()}
                size="sm"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {/* Mention Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-16 mt-1 bg-white border rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={suggestion.id}
                    onClick={() => handleMentionSelect(suggestion)}
                    className="w-full flex items-center gap-2 p-2 hover:bg-gray-50 text-left"
                  >
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={suggestion.imageUrl} />
                      <AvatarFallback className="text-xs">
                        {suggestion.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">{suggestion.name}</div>
                      <div className="text-xs text-gray-500">{suggestion.email}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {familyMembers.length > 0 && (
            <div className="text-xs text-gray-500 flex items-center gap-1">
              <AtSign className="h-3 w-3" />
              Tip: Type @ to mention {familyMembers.length} family member{familyMembers.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Messages List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No messages yet. Start the conversation!</p>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="flex gap-3 p-3 border rounded-lg">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={message.sender.imageUrl} />
                  <AvatarFallback>
                    {message.sender.firstName?.[0]}{message.sender.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">
                        {(message.sender.firstName && message.sender.lastName) 
                          ? `${message.sender.firstName} ${message.sender.lastName}`
                          : message.sender.email ? message.sender.email.split('@')[0] : 'Unknown User'
                        }
                      </span>
                      <Badge className={`text-xs ${getPriorityColor(message.priority)}`}>
                        {message.priority.toLowerCase()}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    {message.sender.id === user?.id && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteMessage(message.id)}
                        className="h-6 w-6 p-0 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3 text-gray-400 hover:text-red-500" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {getTypeIcon(message.messageType)}
                    <Badge variant="outline" className="text-xs">
                      {message.messageType.replace('_', ' ').toLowerCase()}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-700">
                    {renderMessageWithMentions(message.content)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}