import { useLiveQuery } from 'dexie-react-hooks'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

export function EmployeesPage({ filterDept, title = 'Employees Directory' }: { filterDept?: string; title?: string }) {
  const rows = useLiveQuery(() => db.employees.toArray(), []) ?? []
  const filtered = rows.filter((e) => !e.archived && (!filterDept || e.department === filterDept))
  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle={`${filtered.length} team members across branches and kitchens`} />
      <DataTable
        data={filtered}
        exportTitle={title}
        exportFilename="employees"
        columns={[
          { key: 'code', header: 'Emp ID', accessor: (r) => r.code },
          { key: 'fullName', header: 'Name', accessor: (r) => r.fullName },
          { key: 'designation', header: 'Designation', accessor: (r) => r.designation },
          { key: 'department', header: 'Dept', accessor: (r) => r.department },
          { key: 'employmentType', header: 'Type', accessor: (r) => r.employmentType },
          { key: 'dailyWage', header: 'Daily Wage', align: 'right', accessor: (r) => r.dailyWage, render: (r) => formatCurrency(r.dailyWage) },
          { key: 'availability', header: 'Availability', render: (r) => <StatusBadge status={r.availability} /> },
        ]}
      />
    </div>
  )
}

export function StaffSchedulingPage() {
  const rows = useLiveQuery(() => db.staffAssignments.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Event Staff Scheduling" subtitle="Shift allocations with double-booking conflict protection" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Staff Scheduling"
        exportFilename="staff-scheduling"
        columns={[
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'employeeName', header: 'Employee', accessor: (r) => r.employeeName },
          { key: 'role', header: 'Role', accessor: (r) => r.role },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'mealSession', header: 'Session', accessor: (r) => r.mealSession },
          { key: 'wageAmount', header: 'Wage', align: 'right', accessor: (r) => r.wageAmount, render: (r) => formatCurrency(r.wageAmount) },
          { key: 'attendanceStatus', header: 'Attendance', render: (r) => <StatusBadge status={r.attendanceStatus} /> },
        ]}
      />
    </div>
  )
}

export function AttendancePage() {
  const rows = useLiveQuery(() => db.attendance.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Attendance Register" subtitle="Daily and event-based shift attendance records" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Attendance"
        exportFilename="attendance"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'employeeName', header: 'Employee', accessor: (r) => r.employeeName },
          { key: 'date', header: 'Date', accessor: (r) => formatDate(r.date) },
          { key: 'checkIn', header: 'In', accessor: (r) => r.checkIn },
          { key: 'checkOut', header: 'Out', accessor: (r) => r.checkOut },
          { key: 'approvedHours', header: 'Hours', align: 'right', accessor: (r) => r.approvedHours },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function LeaveManagementPage() {
  const rows = useLiveQuery(() => db.leaves.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Leave Management" subtitle="Staff leave requests and approval status" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Leave Management"
        exportFilename="leaves"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'employeeName', header: 'Employee', accessor: (r) => r.employeeName },
          { key: 'leaveType', header: 'Type', accessor: (r) => r.leaveType },
          { key: 'startDate', header: 'From', accessor: (r) => formatDate(r.startDate) },
          { key: 'endDate', header: 'To', accessor: (r) => formatDate(r.endDate) },
          { key: 'days', header: 'Days', align: 'right', accessor: (r) => r.days },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function PayrollPage() {
  const rows = useLiveQuery(() => db.payroll.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Payroll Records" subtitle="Demonstration payslip calculations — does not initiate actual salary payouts or claim statutory accuracy" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Payroll Records"
        exportFilename="payroll"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'employeeName', header: 'Employee', accessor: (r) => r.employeeName },
          { key: 'period', header: 'Period', accessor: (r) => r.period },
          { key: 'workingDays', header: 'Days', align: 'right', accessor: (r) => r.workingDays },
          { key: 'grossAmount', header: 'Gross', align: 'right', accessor: (r) => r.grossAmount, render: (r) => formatCurrency(r.grossAmount) },
          { key: 'deductions', header: 'Deductions', align: 'right', accessor: (r) => r.deductions, render: (r) => formatCurrency(r.deductions) },
          { key: 'netAmount', header: 'Net Pay', align: 'right', accessor: (r) => r.netAmount, render: (r) => <strong>{formatCurrency(r.netAmount)}</strong> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function TasksPage() {
  const rows = useLiveQuery(() => db.tasks.toArray(), []) ?? []
  const markDone = async (id: string) => {
    await db.tasks.update(id, { status: 'Completed', updatedAt: new Date().toISOString() })
    toast.success('Task completed')
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Tasks & Checklists" subtitle="Cross-department operational tasks linked to events" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Tasks"
        exportFilename="tasks"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'title', header: 'Task', accessor: (r) => r.title },
          { key: 'department', header: 'Dept', accessor: (r) => r.department },
          { key: 'assignedTo', header: 'Assigned To', accessor: (r) => r.assignedTo },
          { key: 'dueDate', header: 'Due Date', accessor: (r) => formatDate(r.dueDate) },
          { key: 'priority', header: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'Action',
            render: (r) =>
              r.status !== 'Completed' ? (
                <button type="button" onClick={() => markDone(r.id)} className="rounded bg-[#657747] px-2 py-0.5 text-[11px] text-white">Done</button>
              ) : (
                <span className="text-[11px] text-emerald-600">✓</span>
              ),
          },
        ]}
      />
    </div>
  )
}

export function CorporateContractsPage({ title = 'Corporate Catering Contracts' }: { title?: string }) {
  const rows = useLiveQuery(() => db.corporateContracts.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle="Recurring daily meal contracts, minimum guarantees, and renewal alerts" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle={title}
        exportFilename="corporate-contracts"
        columns={[
          { key: 'code', header: 'Contract #', accessor: (r) => r.code },
          { key: 'customerName', header: 'Corporate Client', accessor: (r) => r.customerName },
          { key: 'serviceLocation', header: 'Location', accessor: (r) => r.serviceLocation },
          { key: 'contractedDailyMeals', header: 'Daily Meals', align: 'right', accessor: (r) => r.contractedDailyMeals },
          { key: 'minCommittedMeals', header: 'Min Commit', align: 'right', accessor: (r) => r.minCommittedMeals },
          { key: 'pricePerMeal', header: 'Rate/Meal', align: 'right', accessor: (r) => r.pricePerMeal, render: (r) => formatCurrency(r.pricePerMeal) },
          { key: 'endDate', header: 'End Date', accessor: (r) => formatDate(r.endDate) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function MealConsumptionPage({ title = 'Meal Consumption & Canteen' }: { title?: string }) {
  const rows = useLiveQuery(() => db.mealConsumption.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle="Clearly distinguishes planned, prepared, served, and minimum-guarantee billable meals" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle={title}
        exportFilename="meal-consumption"
        columns={[
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'serviceDate', header: 'Date', accessor: (r) => formatDate(r.serviceDate) },
          { key: 'customerName', header: 'Client', accessor: (r) => r.customerName },
          { key: 'plannedMeals', header: 'Planned', align: 'right', accessor: (r) => r.plannedMeals },
          { key: 'preparedMeals', header: 'Prepared', align: 'right', accessor: (r) => r.preparedMeals },
          { key: 'servedMeals', header: 'Served', align: 'right', accessor: (r) => r.servedMeals },
          { key: 'billableMeals', header: 'Billable', align: 'right', accessor: (r) => formatNumber(r.billableMeals) },
          { key: 'totalAmount', header: 'Amount', align: 'right', accessor: (r) => r.totalAmount, render: (r) => formatCurrency(r.totalAmount) },
          { key: 'billed', header: 'Billing', render: (r) => <StatusBadge status={r.billed ? 'Posted' : 'Pending'} /> },
        ]}
      />
    </div>
  )
}
