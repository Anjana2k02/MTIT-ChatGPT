import { useMemo, useState } from 'react'

const sampleVehicles = [
  {
    vehicleName: 'Civic',
    registrationNumber: 'ABC-1234',
    vehicleType: 'SEDAN',
    brandModel: 'Honda Civic',
    manufacturingYear: 2019,
    mileage: 54000,
    warrantyStatus: 'OUT',
    customerFullName: 'Kamal Perera',
    customerContact: '0771234567',
    custodianName: 'CUS-003',
    branchLocation: 'Colombo Central',
    latestServiceStatus: 'IN_PROGRESS',
    latestServicePriority: 'HIGH',
    intakeDate: '2026-02-16T10:30:00Z',
    workOrderNumber: 'WO-2026-0042',
    chassisNumber: 'JHMFA16586S000001',
  },
  {
    vehicleName: 'Hilux',
    registrationNumber: 'DEF-9876',
    vehicleType: 'TRUCK',
    brandModel: 'Toyota Hilux',
    manufacturingYear: 2021,
    mileage: 31000,
    warrantyStatus: 'IN',
    customerFullName: 'Nimal Fernando',
    customerContact: '0712223333',
    custodianName: 'CUS-010',
    branchLocation: 'Kandy Branch',
    latestServiceStatus: 'PENDING',
    latestServicePriority: 'NORMAL',
    intakeDate: '2026-01-22T08:10:00Z',
    workOrderNumber: 'WO-2026-0031',
    chassisNumber: 'MROVZ22G9L1200341',
  },
  {
    vehicleName: 'Aqua',
    registrationNumber: 'GHI-4455',
    vehicleType: 'HATCHBACK',
    brandModel: 'Toyota Aqua',
    manufacturingYear: 2017,
    mileage: 78000,
    warrantyStatus: 'OUT',
    customerFullName: 'Anjana Silva',
    customerContact: '0704567890',
    custodianName: 'CUS-004',
    branchLocation: 'Colombo Central',
    latestServiceStatus: 'No Active Service',
    latestServicePriority: 'LOW',
    intakeDate: null,
    workOrderNumber: null,
    chassisNumber: 'NHP10-1234567',
  },
]

const statusOptions = ['All', 'IN_PROGRESS', 'PENDING', 'COMPLETED', 'No Active Service']
const priorityOptions = ['All', 'LOW', 'NORMAL', 'HIGH', 'URGENT']
const vehicleTypes = ['All', 'SEDAN', 'SUV', 'HATCHBACK', 'VAN', 'TRUCK']
const warrantyOptions = ['All', 'IN', 'OUT', 'UNKNOWN']
const branchOptions = ['All', 'Colombo Central', 'Kandy Branch']

const sortOptions = [
  { value: 'intakeDate', label: 'Intake Date' },
  { value: 'manufacturingYear', label: 'Manufacturing Year' },
  { value: 'mileage', label: 'Mileage' },
  { value: 'lastServiceDate', label: 'Last Service Date' },
]

export function VehicleListPage() {
  const [search, setSearch] = useState('')
  const [vehicleType, setVehicleType] = useState('All')
  const [branchLocation, setBranchLocation] = useState('All')
  const [serviceStatus, setServiceStatus] = useState('All')
  const [warrantyStatus, setWarrantyStatus] = useState('All')
  const [sortBy, setSortBy] = useState('intakeDate')
  const [page, setPage] = useState(1)
  const pageSize = 5

  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase()
    let items = [...sampleVehicles]

    if (query) {
      items = items.filter((item) => {
        return (
          item.vehicleName.toLowerCase().includes(query) ||
          item.registrationNumber.toLowerCase().includes(query) ||
          item.chassisNumber.toLowerCase().includes(query) ||
          item.customerFullName.toLowerCase().includes(query)
        )
      })
    }

    if (vehicleType !== 'All') {
      items = items.filter((item) => item.vehicleType === vehicleType)
    }

    if (branchLocation !== 'All') {
      items = items.filter((item) => item.branchLocation === branchLocation)
    }

    if (serviceStatus !== 'All') {
      items = items.filter((item) => item.latestServiceStatus === serviceStatus)
    }

    if (warrantyStatus !== 'All') {
      items = items.filter((item) => item.warrantyStatus === warrantyStatus)
    }

    items.sort((a, b) => {
      if (sortBy === 'intakeDate') {
        return (b.intakeDate || '').localeCompare(a.intakeDate || '')
      }
      if (sortBy === 'manufacturingYear') {
        return (b.manufacturingYear || 0) - (a.manufacturingYear || 0)
      }
      if (sortBy === 'mileage') {
        return (b.mileage || 0) - (a.mileage || 0)
      }
      if (sortBy === 'lastServiceDate') {
        return 0
      }
      return 0
    })

    return items
  }, [search, vehicleType, branchLocation, serviceStatus, warrantyStatus, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredVehicles.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pagedItems = filteredVehicles.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <section className="vehicle-list">
      <header className="vehicle-header">
        <div>
          <h1>Vehicle List</h1>
          <p>Search, filter, and manage the latest service records per vehicle.</p>
        </div>
        <div className="vehicle-count">{filteredVehicles.length} Vehicles</div>
      </header>

      <div className="vehicle-filters">
        <input
          className="search-input"
          placeholder="Search by vehicle, registration, chassis, or customer"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
        />
        <select value={vehicleType} onChange={(event) => setVehicleType(event.target.value)}>
          {vehicleTypes.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <select value={branchLocation} onChange={(event) => setBranchLocation(event.target.value)}>
          {branchOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <select value={serviceStatus} onChange={(event) => setServiceStatus(event.target.value)}>
          {statusOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <select value={warrantyStatus} onChange={(event) => setWarrantyStatus(event.target.value)}>
          {warrantyOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      <div className="vehicle-table">
        <div className="vehicle-row header">
          <span>Vehicle</span>
          <span>Registration</span>
          <span>Type</span>
          <span>Customer</span>
          <span>Branch</span>
          <span>Status</span>
          <span>Intake</span>
        </div>
        {pagedItems.map((item) => (
          <div className="vehicle-row" key={item.registrationNumber}>
            <div>
              <div className="primary">{item.vehicleName}</div>
              <div className="secondary">{item.brandModel}</div>
            </div>
            <div>{item.registrationNumber}</div>
            <div>{item.vehicleType}</div>
            <div>
              <div className="primary">{item.customerFullName}</div>
              <div className="secondary">{item.customerContact}</div>
            </div>
            <div>
              <div className="primary">{item.branchLocation}</div>
              <div className="secondary">{item.custodianName}</div>
            </div>
            <div>
              <div className="status-chip">{item.latestServiceStatus}</div>
              <div className="secondary">{item.latestServicePriority}</div>
            </div>
            <div>
              <div className="primary">{item.intakeDate ? new Date(item.intakeDate).toLocaleDateString() : '—'}</div>
              <div className="secondary">{item.workOrderNumber || 'No Active Service'}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="vehicle-pagination">
        <button
          className="btn ghost"
          type="button"
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button
          className="btn ghost"
          type="button"
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </section>
  )
}
