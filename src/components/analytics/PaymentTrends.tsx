import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/AppContext"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { format, startOfWeek, endOfWeek, eachWeekOfInterval, subWeeks } from "date-fns"
import { formatCurrency } from "@/lib/formatters"

export function PaymentTrends() {
  const { payments, seniors } = useApp()
  
  const generateWeeklyData = () => {
    const today = new Date()
    const startDate = subWeeks(today, 11)
    const weeks = eachWeekOfInterval({ start: startDate, end: today })
    
    return weeks.map(weekStart => {
      const weekEnd = endOfWeek(weekStart)
      const weekPayments = payments.filter(p => {
        const paymentDate = new Date(p.paymentDate)
        return paymentDate >= weekStart && paymentDate <= weekEnd
      })
      
      return {
        week: format(weekStart, 'MMM dd'),
        payments: weekPayments.length,
        amount: weekPayments.reduce((sum, p) => sum + p.amount, 0)
      }
    })
  }

  const weeklyData = generateWeeklyData()
  const recentPayments = payments
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
    .slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Payment Activity</CardTitle>
            <p className="text-sm text-muted-foreground">Weekly payment frequency over 3 months</p>
          </div>
          <Badge variant="outline">
            {payments.length} total payments
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="week" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-semibold">Week of {label}</p>
                        <p className="text-blue-600">
                          {payload[0].value} payments
                        </p>
                        <p className="text-green-600">
                          Total: {formatCurrency(payload[0].payload?.amount || 0)}
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar 
                dataKey="payments" 
                fill="#3b82f6" 
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {recentPayments.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3">Recent Payments</h4>
            <div className="space-y-2">
              {recentPayments.map((payment, index) => {
                const senior = seniors.find(s => 
                  s.id === payments.find(p => p.id === payment.id)?.billId // This would need bill lookup
                )
                return (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium text-sm">{formatCurrency(payment.amount)}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(payment.paymentDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={payment.status === 'completed' ? 'success' : 'secondary'}
                      >
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}