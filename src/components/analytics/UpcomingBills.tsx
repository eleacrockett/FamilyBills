import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useApp } from "@/contexts/AppContext"
import { Calendar, AlertTriangle, Clock } from "lucide-react"
import { format, differenceInDays } from "date-fns"
import { formatCurrency } from "@/lib/formatters"

export function UpcomingBills() {
  const { bills, seniors, getUpcomingBills } = useApp()
  
  const upcomingBills = getUpcomingBills(30)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 10)
  
  const getBadgeVariant = (status: string, daysUntilDue: number) => {
    if (status === 'overdue') return 'destructive'
    if (daysUntilDue <= 3) return 'warning'
    if (daysUntilDue <= 7) return 'secondary'
    return 'outline'
  }
  
  const getPriorityIcon = (status: string, daysUntilDue: number) => {
    if (status === 'overdue') return <AlertTriangle className="h-3 w-3 text-red-600" />
    if (daysUntilDue <= 3) return <AlertTriangle className="h-3 w-3 text-yellow-600" />
    return <Clock className="h-3 w-3 text-blue-600" />
  }

  const totalUpcoming = upcomingBills.reduce((sum, bill) => sum + bill.amount, 0)
  const overdueCount = upcomingBills.filter(b => b.status === 'overdue').length
  const urgentCount = upcomingBills.filter(b => {
    const daysUntilDue = differenceInDays(new Date(b.dueDate), new Date())
    return daysUntilDue <= 3 && b.status !== 'overdue'
  }).length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Upcoming Bills</CardTitle>
          <Calendar className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex gap-2 text-sm">
          <Badge variant="outline">{formatCurrency(totalUpcoming)} total</Badge>
          {overdueCount > 0 && (
            <Badge variant="destructive">{overdueCount} overdue</Badge>
          )}
          {urgentCount > 0 && (
            <Badge variant="warning">{urgentCount} urgent</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {upcomingBills.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No upcoming bills</p>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingBills.map((bill) => {
              const senior = seniors.find(s => s.id === bill.seniorId)
              const daysUntilDue = differenceInDays(new Date(bill.dueDate), new Date())
              const isOverdue = bill.status === 'overdue'
              
              return (
                <div key={bill.id} className="flex items-center justify-between p-3 border rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-start gap-3">
                    {getPriorityIcon(bill.status, daysUntilDue)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{bill.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {senior?.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {isOverdue 
                            ? `${Math.abs(daysUntilDue)} days overdue`
                            : daysUntilDue === 0 
                              ? 'Due today'
                              : daysUntilDue === 1
                                ? 'Due tomorrow'
                                : `Due in ${daysUntilDue} days`
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{formatCurrency(bill.amount)}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(bill.dueDate), 'MMM dd')}
                    </p>
                    <Badge 
                      variant={getBadgeVariant(bill.status, daysUntilDue)}
                      className="text-xs mt-1"
                    >
                      {isOverdue ? 'Overdue' :
                       daysUntilDue <= 3 ? 'Urgent' :
                       daysUntilDue <= 7 ? 'Soon' : 'Scheduled'}
                    </Badge>
                  </div>
                </div>
              )
            })}
            
            {upcomingBills.length > 0 && (
              <div className="pt-3 border-t">
                <Button className="w-full" size="sm">
                  View All Bills
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}