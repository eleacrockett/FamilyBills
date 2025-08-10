"use client"

import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { BillsTable } from "@/components/bills/BillsTable"
import { BillsFilters } from "@/components/bills/BillsFilters"
import { BillsStats } from "@/components/bills/BillsStats"
import { useState } from "react"
import { Bill, BillCategory, BillStatus } from "@/lib/types"

export interface BillFilters {
  search: string
  category: BillCategory | "all"
  status: BillStatus | "all"
  seniorId: string | "all"
  sortBy: "dueDate" | "amount" | "name" | "category"
  sortOrder: "asc" | "desc"
  dateRange: {
    from: string
    to: string
  }
}

export default function BillsPage() {
  const [filters, setFilters] = useState<BillFilters>({
    search: "",
    category: "all",
    status: "all",
    seniorId: "all",
    sortBy: "dueDate",
    sortOrder: "asc",
    dateRange: {
      from: "",
      to: ""
    }
  })

  const [selectedBills, setSelectedBills] = useState<string[]>([])

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Bills Management</h1>
            <p className="text-muted-foreground">Manage all bills across family members</p>
          </div>

          <BillsStats />
          
          <BillsFilters 
            filters={filters}
            onFiltersChange={setFilters}
          />
          
          <BillsTable 
            filters={filters}
            selectedBills={selectedBills}
            onSelectionChange={setSelectedBills}
          />
        </div>
      </main>
    </div>
  )
}