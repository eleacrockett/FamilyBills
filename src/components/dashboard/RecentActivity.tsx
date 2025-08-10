import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertCircle, Clock, DollarSign, UserPlus, FileText, Upload } from "lucide-react"
import { format } from "date-fns"
import { useApp } from "@/contexts/AppContext"
import { Activity } from "@/lib/types"

interface RecentActivityProps {
  seniorId: string | null
}

export function RecentActivity({ seniorId }: RecentActivityProps) {
  const { activities } = useApp()
  const filteredActivities = seniorId 
    ? activities.filter(activity => activity.seniorId === seniorId)
    : activities

  const getActivityIcon = (type: Activity["type"]) => {
    switch(type) {
      case "payment": return <CheckCircle className="h-4 w-4 text-green-600" />
      case "bill_added": return <FileText className="h-4 w-4 text-blue-600" />
      case "reminder": return <Clock className="h-4 w-4 text-yellow-600" />
      case "senior_added": return <UserPlus className="h-4 w-4 text-purple-600" />
      case "overdue": return <AlertCircle className="h-4 w-4 text-red-600" />
      case "document_uploaded": return <Upload className="h-4 w-4 text-blue-600" />
    }
  }

  const getActivityBadge = (type: Activity["type"]) => {
    switch(type) {
      case "payment": return <Badge variant="success">Payment</Badge>
      case "bill_added": return <Badge variant="secondary">New Bill</Badge>
      case "reminder": return <Badge variant="warning">Reminder</Badge>
      case "senior_added": return <Badge variant="default">New User</Badge>
      case "document_uploaded": return <Badge variant="secondary">Document</Badge>
      case "overdue": return <Badge variant="destructive">Overdue</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {filteredActivities.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No recent activity
            </p>
          ) : (
            filteredActivities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
                {getActivityIcon(activity.type)}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-sm">{activity.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                    </div>
                    {getActivityBadge(activity.type)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {format(activity.timestamp, "MMM dd, yyyy 'at' h:mm a")}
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