import { useState, useCallback } from 'react'
import { FamilyMembership } from '@/lib/types'

export interface MentionSuggestion {
  id: string
  name: string
  email: string
  imageUrl?: string
}

export function useMentions(familyMembers: FamilyMembership[]) {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState<MentionSuggestion[]>([])
  const [mentionQuery, setMentionQuery] = useState('')
  const [mentionStart, setMentionStart] = useState(-1)

  const getMentionSuggestions = useCallback((query: string) => {
    if (!query) return []
    
    return familyMembers
      .filter(member => {
        const firstName = member.user.firstName || ''
        const lastName = member.user.lastName || ''
        const name = `${firstName} ${lastName}`.trim().toLowerCase()
        const email = member.user.email.toLowerCase()
        return name.includes(query.toLowerCase()) || email.includes(query.toLowerCase())
      })
      .map(member => {
        const firstName = member.user.firstName || ''
        const lastName = member.user.lastName || ''
        const fullName = `${firstName} ${lastName}`.trim()
        
        return {
          id: member.userId,
          name: fullName || (member.user.email ? member.user.email.split('@')[0] : 'Unknown User'), // Use email username if no name
          email: member.user.email || 'no-email@example.com',
          imageUrl: member.user.imageUrl
        }
      })
      .slice(0, 5) // Limit to 5 suggestions
  }, [familyMembers])

  const handleInputChange = useCallback((value: string, cursorPosition: number) => {
    // Check if @ was typed
    const beforeCursor = value.substring(0, cursorPosition)
    const lastAtIndex = beforeCursor.lastIndexOf('@')
    
    if (lastAtIndex !== -1) {
      const afterAt = beforeCursor.substring(lastAtIndex + 1)
      
      // Check if we're still in a mention (no spaces after @)
      if (!afterAt.includes(' ') && afterAt.length >= 0) {
        setMentionStart(lastAtIndex)
        setMentionQuery(afterAt)
        setSuggestions(getMentionSuggestions(afterAt))
        setShowSuggestions(true)
        return
      }
    }
    
    // Hide suggestions if not in mention context
    setShowSuggestions(false)
    setSuggestions([])
    setMentionQuery('')
    setMentionStart(-1)
  }, [getMentionSuggestions])

  const selectMention = useCallback((suggestion: MentionSuggestion, currentValue: string, cursorPosition: number) => {
    if (mentionStart === -1) return currentValue

    const beforeMention = currentValue.substring(0, mentionStart)
    const afterCursor = currentValue.substring(cursorPosition)
    const mentionText = `@${suggestion.name} `
    
    const newValue = beforeMention + mentionText + afterCursor
    
    setShowSuggestions(false)
    setSuggestions([])
    setMentionQuery('')
    setMentionStart(-1)
    
    return {
      newValue,
      newCursorPosition: beforeMention.length + mentionText.length
    }
  }, [mentionStart])

  const extractMentions = useCallback((content: string): string[] => {
    const mentionRegex = /@([^@\s]+(?:\s+[^@\s]+)*)/g
    const mentions: string[] = []
    let match
    
    while ((match = mentionRegex.exec(content)) !== null) {
      const mentionName = match[1].trim()
      // Find user ID by name
      const member = familyMembers.find(m => {
        const firstName = m.user.firstName || ''
        const lastName = m.user.lastName || ''
        const fullName = `${firstName} ${lastName}`.trim()
        const displayName = fullName || (m.user.email ? m.user.email.split('@')[0] : 'Unknown User')
        return displayName === mentionName
      })
      if (member) {
        mentions.push(member.userId)
      }
    }
    
    return mentions
  }, [familyMembers])

  const renderMessageWithMentions = useCallback((content: string) => {
    const parts = content.split(/(@[^@\s]+(?:\s+[^@\s]+)*)/g)
    
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        const mentionName = part.substring(1)
        const member = familyMembers.find(m => {
          const firstName = m.user.firstName || ''
          const lastName = m.user.lastName || ''
          const fullName = `${firstName} ${lastName}`.trim()
          const displayName = fullName || (m.user.email ? m.user.email.split('@')[0] : 'Unknown User')
          return displayName === mentionName
        })
        
        if (member) {
          return (
            <span 
              key={index} 
              className="bg-blue-100 text-blue-800 px-1 rounded font-medium"
              title={member.user.email}
            >
              @{mentionName}
            </span>
          )
        }
      }
      return part
    })
  }, [familyMembers])

  return {
    showSuggestions,
    suggestions,
    handleInputChange,
    selectMention,
    extractMentions,
    renderMessageWithMentions
  }
}