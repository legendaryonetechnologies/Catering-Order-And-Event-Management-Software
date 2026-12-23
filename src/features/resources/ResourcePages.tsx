import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/database/db'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

export function EquipmentPage() {
  const items = useLiveQuery(() => db.equipment.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Catering Equipment Register" subtitle="Cooking vessels, chafing dishes, buffet counters, plates, chairs & maintenance" />
      <DataTable
        data={items.filter((i) => !i.archived)}
        exportTitle="Catering Equipment"
        exportFilename="equipment"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Equipment', accessor: (r) => r.name },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'totalQty', header: 'Total', align: 'right', accessor: (r) => r.totalQty },
          { key: 'reservedQty', header: 'Reserved', align: 'right', accessor: (r) => r.reservedQty },
          { key: 'availableQty', header: 'Available', align: 'right', accessor: (r) => r.availableQty },
          { key: 'condition', header: 'Condition', render: (r) => <StatusBadge status={r.condition} /> },
          { key: 'rentalRate', header: 'Rate', align: 'right', accessor: (r) => r.rentalRate, render: (r) => formatCurrency(r.rentalRate) },
        ]}
      />
    </div>
  )
}

export function EquipmentReservationsPage() {
  const rows = useLiveQuery(() => db.equipmentReservations.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Equipment Reservations" subtitle="Event-linked allocations with overlap & over-allocation protection" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Equipment Reservations"
        exportFilename="equipment-reservations"
        columns={[
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'equipmentName', header: 'Equipment', accessor: (r) => r.equipmentName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'quantity', header: 'Qty', align: 'right', accessor: (r) => r.quantity },
          { key: 'startDate', header: 'From', accessor: (r) => formatDate(r.startDate) },
          { key: 'endDate', header: 'To', accessor: (r) => formatDate(r.endDate) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function EquipmentRentalsPage() {
  const rows = useLiveQuery(() => db.equipmentRentals.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Equipment Rentals" subtitle="Security deposits tracked separately from actual rental charges" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Equipment Rentals"
        exportFilename="equipment-rentals"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'equipmentName', header: 'Rented Item', accessor: (r) => r.equipmentName },
          { key: 'vendorName', header: 'Vendor', accessor: (r) => r.vendorName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'returnDueDate', header: 'Return Due', accessor: (r) => formatDate(r.returnDueDate) },
          { key: 'rentalCharge', header: 'Rental Charge', align: 'right', accessor: (r) => r.rentalCharge, render: (r) => formatCurrency(r.rentalCharge) },
          { key: 'securityDeposit', header: 'Deposit', align: 'right', accessor: (r) => r.securityDeposit, render: (r) => formatCurrency(r.securityDeposit) },
          { key: 'paymentStatus', header: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
        ]}
      />
    </div>
  )
}

export function VehiclesPage() {
  const rows = useLiveQuery(() => db.vehicles.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Vehicles Fleet" subtitle="Manual demonstration transport status — no live GPS tracking" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Vehicles Fleet"
        exportFilename="vehicles"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'registrationNo', header: 'Vehicle Reg.', accessor: (r) => r.registrationNo },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'ownership', header: 'Ownership', accessor: (r) => r.ownership },
          { key: 'assignedDriver', header: 'Driver', accessor: (r) => r.assignedDriver },
          { key: 'capacityKg', header: 'Capacity (kg)', align: 'right', accessor: (r) => r.capacityKg, render: (r) => formatNumber(r.capacityKg) },
          { key: 'availability', header: 'Availability', render: (r) => <StatusBadge status={r.availability} /> },
        ]}
      />
    </div>
  )
}

export function TransportSchedulePage() {
  const rows = useLiveQuery(() => db.transportSchedules.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Transport Scheduling" subtitle="Vehicle dispatch schedules, destinations, and trip charges" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Transport Schedules"
        exportFilename="transport-schedules"
        columns={[
          { key: 'code', header: 'Ref', accessor: (r) => r.code },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'vehicleReg', header: 'Vehicle', accessor: (r) => r.vehicleReg },
          { key: 'driverName', header: 'Driver', accessor: (r) => r.driverName },
          { key: 'destination', header: 'Destination', accessor: (r) => r.destination },
          { key: 'tripCharge', header: 'Trip Charge', align: 'right', accessor: (r) => r.tripCharge, render: (r) => formatCurrency(r.tripCharge) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function DispatchPage() {
  const rows = useLiveQuery(() => db.dispatches.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Dispatch & Delivery Manifest" subtitle="Food batch allocation, packaging checklists, and delivery confirmation" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Dispatch & Delivery"
        exportFilename="dispatch"
        columns={[
          { key: 'code', header: 'Disp. ID', accessor: (r) => r.code },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'vehicleReg', header: 'Vehicle', accessor: (r) => r.vehicleReg },
          { key: 'driverName', header: 'Driver', accessor: (r) => r.driverName },
          { key: 'totalQuantity', header: 'Portions', align: 'right', accessor: (r) => r.totalQuantity },
          { key: 'packagingDetails', header: 'Packaging', accessor: (r) => r.packagingDetails },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}
