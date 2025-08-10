import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/contexts/AppContext"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { BillCategory } from "@/lib/types"
import { formatCurrency } from "@/lib/formatters"

const CATEGORY_COLORS = {
  utilities: '#3b82f6',
  healthcare: '#ef4444',
  insurance: '#10b981',
  housing: '#f59e0b',
  communications: '#8b5cf6',
  transportation: '#06b6d4',
  food: '#84cc16',
  other: '#6b7280'
}

const CATEGORY_LABELS = {
  utilities: 'Utilities',
  healthcare: 'Healthcare',
  insurance: 'Insurance',
  housing: 'Housing',
  communications: 'Communications',
  transportation: 'Transportation',
  food: 'Food & Groceries',
  other: 'Other'
}

export function CategoryBreakdown() {
  const { bills, payments } = useApp()
  
  const generateCategoryData = () => {
    const categoryTotals: Record<BillCategory, number> = {
      utilities: 0,
      healthcare: 0,
      insurance: 0,
      housing: 0,
      communications: 0,
      transportation: 0,
      food: 0,
      other: 0
    }
    
    // Calculate spending by category from payments
    payments.forEach(payment => {
      const bill = bills.find(b => b.id === payment.billId)
      if (bill) {
        categoryTotals[bill.category] += payment.amount
      }
    })
    
    // Also include pending/overdue amounts
    bills.forEach(bill => {
      if (bill.status === 'pending' || bill.status === 'overdue') {
        categoryTotals[bill.category] += bill.amount
      }
    })
    
    return Object.entries(categoryTotals)
      .filter(([_, amount]) => amount > 0)
      .map(([category, amount]) => ({
        name: CATEGORY_LABELS[category as BillCategory],
        value: amount,
        category: category as BillCategory
      }))
      .sort((a, b) => b.value - a.value)
  }

  const categoryData = generateCategoryData()
  const totalSpending = categoryData.reduce((sum, item) => sum + item.value, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
        <p className="text-sm text-muted-foreground">
          Total: {formatCurrency(totalSpending)}
        </p>
      </CardHeader>
      <CardContent>
        {categoryData.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            No spending data available
          </div>
        ) : (
          <>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={CATEGORY_COLORS[entry.category]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload
                        const percentage = ((data.value / totalSpending) * 100).toFixed(1)
                        return (
                          <div className="bg-white p-3 border rounded-lg shadow-lg">
                            <p className="font-semibold">{data.name}</p>
                            <p className="text-blue-600">{formatCurrency(data.value)}</p>
                            <p className="text-sm text-muted-foreground">{percentage}% of total</p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {categoryData.slice(0, 5).map((item, index) => {
                const percentage = ((item.value / totalSpending) * 100).toFixed(1)
                return (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: CATEGORY_COLORS[item.category] }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-medium">{formatCurrency(item.value)}</span>
                      <span className="text-muted-foreground ml-1">({percentage}%)</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}