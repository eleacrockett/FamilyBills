import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/contexts/AppContext"
import { DollarSign, Calendar, AlertTriangle, CheckCircle, Clock, FileText } from "lucide-react"
import { formatCurrency } from "@/lib/formatters"

export function BillsStats() {
  const { bills, payments } = useApp()
  
  const totalBills = bills.length
  const paidBills = bills.filter(b => b.status === 'paid').length
  const pendingBills = bills.filter(b => b.status === 'pending').length
  const overdueBills = bills.filter(b => b.status === 'overdue').length
  const scheduledBills = bills.filter(b => b.status === 'scheduled').length

  const totalPendingAmount = bills
    .filter(b => b.status === 'pending' || b.status === 'overdue')
    .reduce((sum, b) => sum + b.amount, 0)

  const totalPaidThisMonth = payments
    .filter(p => {
      const paymentDate = new Date(p.paymentDate)
      const now = new Date()
      return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear()
    })
    .reduce((sum, p) => sum + p.amount, 0)

  const averageBillAmount = totalBills > 0 ? bills.reduce((sum, b) => sum + b.amount, 0) / totalBills : 0

  const stats = [
    {
      title: "Total Bills",
      value: totalBills.toString(),
      subtitle: "All bills tracked",
      icon: FileText,
      color: "blue"
    },
    {
      title: "Pending Amount",
      value: formatCurrency(totalPendingAmount),
      subtitle: `${pendingBills + overdueBills} bills`,
      icon: DollarSign,
      color: "yellow"
    },
    {
      title: "Paid This Month",
      value: formatCurrency(totalPaidThisMonth),
      subtitle: `${payments.length} payments`,
      icon: CheckCircle,
      color: "green"
    },
    {
      title: "Overdue",
      value: overdueBills.toString(),
      subtitle: "Need immediate attention",
      icon: AlertTriangle,
      color: "red"
    }
  ]

  const getColorClasses = (color: string) => {
    switch (color) {
      case "blue": return "text-blue-600 bg-blue-100"
      case "yellow": return "text-yellow-600 bg-yellow-100"
      case "green": return "text-green-600 bg-green-100"
      case "red": return "text-red-600 bg-red-100"
      default: return "text-gray-600 bg-gray-100"
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <div className={`p-2 rounded-full ${getColorClasses(stat.color)}`}>
              <stat.icon className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}