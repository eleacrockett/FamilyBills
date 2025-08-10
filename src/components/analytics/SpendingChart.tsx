import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/contexts/AppContext"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns"
import { formatCurrency } from "@/lib/formatters"

export function SpendingChart() {
  const { payments } = useApp()
  
  const generateChartData = () => {
    const data = []
    const today = new Date()
    
    for (let i = 11; i >= 0; i--) {
      const month = subMonths(today, i)
      const monthStart = startOfMonth(month)
      const monthEnd = endOfMonth(month)
      
      const monthPayments = payments.filter(p => {
        const paymentDate = new Date(p.paymentDate)
        return paymentDate >= monthStart && paymentDate <= monthEnd
      })
      
      const totalSpent = monthPayments.reduce((sum, p) => sum + p.amount, 0)
      
      data.push({
        month: format(month, 'MMM yyyy'),
        spending: totalSpent,
        payments: monthPayments.length
      })
    }
    
    return data
  }

  const chartData = generateChartData()
  const maxSpending = Math.max(...chartData.map(d => d.spending))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending Trends</CardTitle>
        <p className="text-sm text-muted-foreground">Monthly spending over the last year</p>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="month" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-semibold">{label}</p>
                        <p className="text-blue-600">
                          Spending: {formatCurrency(payload[0].value as number)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {payload[0].payload?.payments} payments made
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Line 
                type="monotone" 
                dataKey="spending" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}