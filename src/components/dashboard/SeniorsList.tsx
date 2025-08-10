import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UserPlus, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useApp } from "@/contexts/AppContext"
import { useState } from "react"
import { AddSeniorModal } from "@/components/modals/AddSeniorModal"

interface SeniorsListProps {
  onSelectSenior: (id: string | null) => void
  selectedId: string | null
}

export function SeniorsList({ onSelectSenior, selectedId }: SeniorsListProps) {
  const { seniors, getSeniorBills, getUpcomingBills } = useApp()
  const [showAddModal, setShowAddModal] = useState(false)
  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Family Members</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setShowAddModal(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {seniors.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-2">No family members added yet</p>
              <Button onClick={() => setShowAddModal(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Your First Family Member
              </Button>
            </div>
          ) : (
            seniors.map((senior) => {
              const seniorBills = getSeniorBills(senior.id)
              const upcomingBills = seniorBills.filter(b => 
                b.status === 'pending' || b.status === 'overdue'
              ).length
              
              return (
                <div
                  key={senior.id}
                  onClick={() => onSelectSenior(senior.id === selectedId ? null : senior.id)}
                  className={cn(
                    "p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md",
                    selectedId === senior.id && "border-primary bg-primary/5"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{senior.name}</h3>
                      <p className="text-sm text-muted-foreground">{senior.relationship}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">{seniorBills.length} bills</Badge>
                        {upcomingBills > 0 && (
                          <Badge variant="warning">{upcomingBills} due soon</Badge>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
      {showAddModal && <AddSeniorModal onClose={() => setShowAddModal(false)} />}
    </>
  )
}