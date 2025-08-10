import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/contexts/AppContext"
import { DollarSign, TrendingUp, Calendar, Users, CreditCard, AlertTriangle } from "lucide-react"
import { addMonths, startOfMonth, endOfMonth } from "date-fns"
import { formatCurrency } from "@/lib/formatters"

export function AnalyticsOverview() {
  const { bills, payments, seniors } = useApp()
  
  const currentMonth = new Date()
  const previousMonth = addMonths(currentMonth, -1)
  
  const currentMonthStart = startOfMonth(currentMonth)
  const currentMonthEnd = endOfMonth(currentMonth)
  const previousMonthStart = startOfMonth(previousMonth)
  const previousMonthEnd = endOfMonth(previousMonth)
  
  const currentMonthPayments = payments.filter(p => {
    const paymentDate = new Date(p.paymentDate)
    return paymentDate >= currentMonthStart && paymentDate <= currentMonthEnd
  })
  
  const previousMonthPayments = payments.filter(p => {
    const paymentDate = new Date(p.paymentDate)
    return paymentDate >= previousMonthStart && paymentDate <= previousMonthEnd
  })
  
  const totalSpentThisMonth = currentMonthPayments.reduce((sum, p) => sum + p.amount, 0)
  const totalSpentLastMonth = previousMonthPayments.reduce((sum, p) => sum + p.amount, 0)
  const spendingChange = totalSpentLastMonth > 0 ? ((totalSpentThisMonth - totalSpentLastMonth) / totalSpentLastMonth) * 100 : 0
  
  const pendingBills = bills.filter(b => b.status === 'pending' || b.status === 'overdue')
  const totalPending = pendingBills.reduce((sum, b) => sum + b.amount, 0)
  
  const overdueBills = bills.filter(b => b.status === 'overdue')
  const upcomingBills = bills.filter(b => {
    const dueDate = new Date(b.dueDate)
    const today = new Date()
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
    return dueDate >= today && dueDate <= nextWeek && b.status === 'pending'
  })

  const metrics = [
    {
      title: "Monthly Spending",
      value: formatCurrency(totalSpentThisMonth),
      change: `${spendingChange >= 0 ? '+' : ''}${spendingChange.toFixed(1)}%`,
      changeType: spendingChange >= 0 ? 'increase' : 'decrease',
      icon: DollarSign,
      description: "vs last month"
    },
    {
      title: "Pending Bills",
      value: formatCurrency(totalPending),
      change: `${pendingBills.length} bills`,
      changeType: 'neutral',
      icon: Calendar,
      description: "awaiting payment"
    },
    {
      title: "Family Members",
      value: seniors.length.toString(),
      change: `${bills.length} total bills`,
      changeType: 'neutral',
      icon: Users,
      description: "under management"
    },
    {
      title: "This Week",
      value: upcomingBills.length.toString(),
      change: overdueBills.length > 0 ? `${overdueBills.length} overdue` : 'All current',
      changeType: overdueBills.length > 0 ? 'warning' : 'success',
      icon: overdueBills.length > 0 ? AlertTriangle : TrendingUp,
      description: "bills due soon"
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
            <metric.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <span 
                className={`font-medium ${
                  metric.changeType === 'increase' ? 'text-red-600' :
                  metric.changeType === 'decrease' ? 'text-green-600' :
                  metric.changeType === 'warning' ? 'text-yellow-600' :
                  metric.changeType === 'success' ? 'text-green-600' :
                  'text-muted-foreground'
                }`}
              >
                {metric.change}
              </span>
              <span>{metric.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}