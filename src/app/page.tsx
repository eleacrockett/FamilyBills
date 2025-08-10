"use client"

import { useState } from "react"
import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { SeniorsList } from "@/components/dashboard/SeniorsList"
import { BillsOverview } from "@/components/dashboard/BillsOverview"
import { QuickActions } from "@/components/dashboard/QuickActions"
import { RecentActivity } from "@/components/dashboard/RecentActivity"
import { MessageCenter } from "@/components/family/MessageCenter"
import { FamilyManagement } from "@/components/family/FamilyManagement"
import { PendingInvitations } from "@/components/family/PendingInvitations"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApp } from "@/contexts/AppContext"

export default function Home() {
  const [selectedSeniorId, setSelectedSeniorId] = useState<string | null>(null)
  const { seniors } = useApp()
  const selectedSenior = seniors.find(s => s.id === selectedSeniorId)

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      
      <main className="container mx-auto px-4 py-8">
        <PendingInvitations />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <SeniorsList 
              onSelectSenior={setSelectedSeniorId}
              selectedId={selectedSeniorId}
            />
            <QuickActions className="mt-6" />
          </div>
          
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="bills">Bills</TabsTrigger>
                <TabsTrigger value="family" disabled={!selectedSeniorId}>Family</TabsTrigger>
                <TabsTrigger value="messages" disabled={!selectedSeniorId}>Messages</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-6 mt-6">
                <BillsOverview seniorId={selectedSeniorId} />
                <RecentActivity seniorId={selectedSeniorId} />
              </TabsContent>
              
              <TabsContent value="bills" className="mt-6">
                <BillsOverview seniorId={selectedSeniorId} />
              </TabsContent>
              
              <TabsContent value="family" className="mt-6">
                {selectedSenior && (
                  <FamilyManagement 
                    seniorId={selectedSenior.id} 
                    seniorName={selectedSenior.name}
                  />
                )}
              </TabsContent>
              
              <TabsContent value="messages" className="mt-6">
                {selectedSeniorId && (
                  <MessageCenter seniorId={selectedSeniorId} />
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  )
}