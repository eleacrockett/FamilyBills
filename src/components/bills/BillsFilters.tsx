import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/AppContext"
import { Search, Filter, SortAsc, SortDesc, X, Calendar, Download } from "lucide-react"
import { BillFilters } from "@/app/bills/page"
import { BillCategory, BillStatus } from "@/lib/types"

interface BillsFiltersProps {
  filters: BillFilters
  onFiltersChange: (filters: BillFilters) => void
}

export function BillsFilters({ filters, onFiltersChange }: BillsFiltersProps) {
  const { seniors } = useApp()

  const categories: { value: BillCategory | "all"; label: string }[] = [
    { value: "all", label: "All Categories" },
    { value: "utilities", label: "Utilities" },
    { value: "healthcare", label: "Healthcare" },
    { value: "insurance", label: "Insurance" },
    { value: "housing", label: "Housing" },
    { value: "communications", label: "Communications" },
    { value: "transportation", label: "Transportation" },
    { value: "food", label: "Food & Groceries" },
    { value: "other", label: "Other" }
  ]

  const statuses: { value: BillStatus | "all"; label: string }[] = [
    { value: "all", label: "All Statuses" },
    { value: "pending", label: "Pending" },
    { value: "overdue", label: "Overdue" },
    { value: "scheduled", label: "Scheduled" },
    { value: "paid", label: "Paid" }
  ]

  const sortOptions = [
    { value: "dueDate", label: "Due Date" },
    { value: "amount", label: "Amount" },
    { value: "name", label: "Bill Name" },
    { value: "category", label: "Category" }
  ]

  const updateFilters = (updates: Partial<BillFilters>) => {
    onFiltersChange({ ...filters, ...updates })
  }

  const clearFilters = () => {
    onFiltersChange({
      search: "",
      category: "all",
      status: "all",
      seniorId: "all",
      sortBy: "dueDate",
      sortOrder: "asc",
      dateRange: { from: "", to: "" }
    })
  }

  const activeFiltersCount = [
    filters.search,
    filters.category !== "all",
    filters.status !== "all",
    filters.seniorId !== "all",
    filters.dateRange.from,
    filters.dateRange.to
  ].filter(Boolean).length

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Search and Quick Actions */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search bills by name, provider, or account..."
                  value={filters.search}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="pl-9"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              {activeFiltersCount > 0 && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Clear ({activeFiltersCount})
                </Button>
              )}
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Family Member Filter */}
            <div>
              <label className="text-sm font-medium mb-1 block">Family Member</label>
              <Select value={filters.seniorId} onValueChange={(value) => updateFilters({ seniorId: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Members</SelectItem>
                  {seniors.map((senior) => (
                    <SelectItem key={senior.id} value={senior.id}>
                      {senior.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-sm font-medium mb-1 block">Category</label>
              <Select value={filters.category} onValueChange={(value) => updateFilters({ category: value as BillCategory | "all" })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-sm font-medium mb-1 block">Status</label>
              <Select value={filters.status} onValueChange={(value) => updateFilters({ status: value as BillStatus | "all" })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort Options */}
            <div>
              <label className="text-sm font-medium mb-1 block">Sort By</label>
              <div className="flex gap-1">
                <Select value={filters.sortBy} onValueChange={(value) => updateFilters({ sortBy: value as any })}>
                  <SelectTrigger className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateFilters({ 
                    sortOrder: filters.sortOrder === "asc" ? "desc" : "asc" 
                  })}
                >
                  {filters.sortOrder === "asc" ? 
                    <SortAsc className="h-4 w-4" /> : 
                    <SortDesc className="h-4 w-4" />
                  }
                </Button>
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="text-sm font-medium mb-1 block">Due Date Range</label>
              <div className="flex gap-1">
                <Input
                  type="date"
                  value={filters.dateRange.from}
                  onChange={(e) => updateFilters({ 
                    dateRange: { ...filters.dateRange, from: e.target.value } 
                  })}
                  className="text-xs"
                />
                <Input
                  type="date"
                  value={filters.dateRange.to}
                  onChange={(e) => updateFilters({ 
                    dateRange: { ...filters.dateRange, to: e.target.value } 
                  })}
                  className="text-xs"
                />
              </div>
            </div>
          </div>

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t">
              {filters.search && (
                <Badge variant="secondary" className="gap-1">
                  Search: {filters.search}
                  <button onClick={() => updateFilters({ search: "" })}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.category !== "all" && (
                <Badge variant="secondary" className="gap-1">
                  Category: {categories.find(c => c.value === filters.category)?.label}
                  <button onClick={() => updateFilters({ category: "all" })}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.status !== "all" && (
                <Badge variant="secondary" className="gap-1">
                  Status: {statuses.find(s => s.value === filters.status)?.label}
                  <button onClick={() => updateFilters({ status: "all" })}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {filters.seniorId !== "all" && (
                <Badge variant="secondary" className="gap-1">
                  {seniors.find(s => s.id === filters.seniorId)?.name}
                  <button onClick={() => updateFilters({ seniorId: "all" })}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}