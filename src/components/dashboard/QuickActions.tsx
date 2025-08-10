import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, DollarSign, Calendar, Download, Shield, CreditCard } from "lucide-react"
import { cn } from "@/lib/utils"

interface QuickActionsProps {
  className?: string
}

export function QuickActions({ className }: QuickActionsProps) {
  const actions = [
    { icon: DollarSign, label: "Quick Pay", color: "text-green-600" },
    { icon: Calendar, label: "Schedule Payment", color: "text-blue-600" },
    { icon: FileText, label: "Add New Bill", color: "text-purple-600" },
    { icon: Download, label: "Export Report", color: "text-orange-600" },
    { icon: Shield, label: "Security Settings", color: "text-red-600" },
    { icon: CreditCard, label: "Payment Methods", color: "text-indigo-600" },
  ]

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              className="h-auto flex-col py-4 hover:shadow-md transition-all"
            >
              <action.icon className={cn("h-6 w-6 mb-2", action.color)} />
              <span className="text-xs">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}