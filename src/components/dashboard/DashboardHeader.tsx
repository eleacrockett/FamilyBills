"use client"

import { useState } from "react"
import { Bell, Settings, User, LogOut, BarChart3, Home, Calendar, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserButton, useUser } from "@clerk/nextjs"
import Link from "next/link"
import { usePathname } from "next/navigation"
import NotificationCenter from "@/components/notifications/NotificationCenter"
import { useNotifications } from "@/hooks/useNotifications"

export function DashboardHeader() {
  const pathname = usePathname()
  const { user } = useUser()
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false)
  const { unreadCount } = useNotifications()

  return (
    <header className="bg-white border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-primary">FamilyBills</h1>
              <span className="text-sm text-muted-foreground">Caring for loved ones made simple</span>
            </Link>
            
            <nav className="flex items-center space-x-1">
              <Link href="/">
                <Button 
                  variant={pathname === "/" ? "secondary" : "ghost"} 
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/analytics">
                <Button 
                  variant={pathname === "/analytics" ? "secondary" : "ghost"} 
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Button>
              </Link>
              <Link href="/bills">
                <Button 
                  variant={pathname === "/bills" ? "secondary" : "ghost"} 
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Bills
                </Button>
              </Link>
              <Link href="/calendar">
                <Button 
                  variant={pathname === "/calendar" ? "secondary" : "ghost"} 
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Calendar className="h-4 w-4" />
                  Calendar
                </Button>
              </Link>
            </nav>
          </div>
          
          <nav className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative"
              onClick={() => setIsNotificationCenterOpen(true)}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5" />
            </Button>
            {user && (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-muted-foreground">
                  Welcome, {user.firstName || user.emailAddresses[0].emailAddress}
                </span>
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-8 h-8"
                    }
                  }}
                />
              </div>
            )}
          </nav>
        </div>
      </div>
      
      <NotificationCenter 
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
      />
    </header>
  )
}