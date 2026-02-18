import { useMemo, useState } from 'react'
import { createServiceIntake } from '../services/intakeService'

const nicPattern = /^([0-9]{9}[VvXx]|[0-9]{12})$/
const phonePattern = /^[0-9]{10}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const todayIso = () => new Date().toISOString().slice(0, 10)

const generateWorkOrder = () => {
    const year = new Date().getFullYear()
    const random = Math.floor(1000 + Math.random() * 9000)
    return `WO-${year}-${random}`
}

export function ServiceIntakePage() {
    const [workOrderNumber] = useState(generateWorkOrder)
    const [intakeDate] = useState(todayIso())
    const [intakeTimestamp] = useState(new Date().toISOString())

    const [form, setForm] = useState({
        customer: {
            fullName: '',
            nic: '',
            primaryPhone: '',
            secondaryPhone: '',
            email: '',
            addressStreet: '',
            addressCity: '',
            addressPostal: '',
            customerType: 'INDIVIDUAL',
            companyRegNo: '',
            taxId: '',
            customerSince: '',
            preferredContactMethod: 'PHONE',
            emergencyContactName: '',
            emergencyContactPhone: '',
        },
        vehicle: {
            vehicleName: '',
            registrationNumber: '',
            chassisNumber: '',
            engineNumber: '',
            brand: '',
            model: '',
            manufacturingYear: '',
            vehicleType: 'SEDAN',
            fuelType: 'PETROL',
            transmissionType: 'AUTO',
            mileage: '',
            color: '',
            insuranceProvider: '',
            insuranceExpiryDate: '',
            warrantyStatus: 'OUT',
            lastServiceDate: '',
        },
        service: {
            serviceType: 'FULL_SERVICE',
            servicePriority: 'NORMAL',
            problemDescription: '',
            estimatedBudget: '',
            expectedCompletionDate: '',
            assignedTechnician: '',
            partsRequired: [{ name: '', quantity: 1, unitPrice: '' }],
            laborCost: '',
            customerApprovalRequired: true,
            approvalStatus: 'PENDING',
            serviceAgreementConfirmed: false,
        },
        internal: {
            branchLocation: '',
            serviceAdvisor: '',
            custodian: '',
            paymentMethod: 'CARD',
            vatPercentage: 15,
            discountPercentage: 0,
            internalNotes: '',
        },
    })

    const [errors, setErrors] = useState({})
    const [submitState, setSubmitState] = useState('idle')
    const [submitMessage, setSubmitMessage] = useState('')

    const updateField = (section, field, value) => {
        setForm((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value,
            },
        }))
    }

    const updatePart = (index, field, value) => {
        setForm((prev) => {
            const nextParts = prev.service.partsRequired.map((part, i) =>
                i === index ? { ...part, [field]: value } : part,
            )
            return {
                ...prev,
                service: {
                    ...prev.service,
                    partsRequired: nextParts,
                },
            }
        })
    }

    const addPart = () => {
        setForm((prev) => ({
            ...prev,
            service: {
                ...prev.service,
                partsRequired: [...prev.service.partsRequired, { name: '', quantity: 1, unitPrice: '' }],
            },
        }))
    }

    const removePart = (index) => {
        setForm((prev) => {
            const nextParts = prev.service.partsRequired.filter((_, i) => i !== index)
            return {
                ...prev,
                service: {
                    ...prev.service,
                    partsRequired: nextParts.length ? nextParts : [{ name: '', quantity: 1, unitPrice: '' }],
                },
            }
        })
    }

    const partsCost = useMemo(() => {
        return form.service.partsRequired.reduce((sum, part) => {
            const qty = Number(part.quantity) || 0
            const price = Number(part.unitPrice) || 0
            return sum + qty * price
        }, 0)
    }, [form.service.partsRequired])

    const laborCost = Number(form.service.laborCost) || 0
    const totalCost = partsCost + laborCost
    const vatRate = Number(form.internal.vatPercentage) || 0
    const discountRate = Number(form.internal.discountPercentage) || 0
    const finalPayable = totalCost + totalCost * (vatRate / 100) - totalCost * (discountRate / 100)

    const validate = () => {
        const nextErrors = {}
        const { customer, vehicle, service, internal } = form
        const currentYear = new Date().getFullYear()

        if (!customer.fullName.trim()) nextErrors.fullName = 'Full name is required'
        if (!nicPattern.test(customer.nic)) nextErrors.nic = 'NIC is invalid'
        if (!phonePattern.test(customer.primaryPhone)) nextErrors.primaryPhone = 'Primary phone must be 10 digits'
        if (customer.secondaryPhone && !phonePattern.test(customer.secondaryPhone)) {
            nextErrors.secondaryPhone = 'Secondary phone must be 10 digits'
        }
        if (!emailPattern.test(customer.email)) nextErrors.email = 'Email is invalid'
        if (!customer.addressStreet.trim()) nextErrors.addressStreet = 'Street is required'
        if (!customer.addressCity.trim()) nextErrors.addressCity = 'City is required'
        if (!customer.addressPostal.trim()) nextErrors.addressPostal = 'Postal code is required'
        if (customer.customerType === 'CORPORATE' && !customer.companyRegNo.trim()) {
            nextErrors.companyRegNo = 'Company registration is required'
        }
        if (!customer.customerSince) nextErrors.customerSince = 'Customer since date is required'
        if (!customer.emergencyContactName.trim()) nextErrors.emergencyContactName = 'Emergency contact name is required'
        if (!phonePattern.test(customer.emergencyContactPhone)) {
            nextErrors.emergencyContactPhone = 'Emergency contact phone must be 10 digits'
        }

        if (!vehicle.vehicleName.trim()) nextErrors.vehicleName = 'Vehicle name is required'
        if (!vehicle.registrationNumber.trim()) nextErrors.registrationNumber = 'Registration number is required'
        if (!vehicle.chassisNumber.trim()) nextErrors.chassisNumber = 'Chassis number is required'
        if (!vehicle.engineNumber.trim()) nextErrors.engineNumber = 'Engine number is required'
        if (!vehicle.brand.trim()) nextErrors.brand = 'Brand is required'
        if (!vehicle.model.trim()) nextErrors.model = 'Model is required'
        if (!vehicle.manufacturingYear || Number(vehicle.manufacturingYear) > currentYear) {
            nextErrors.manufacturingYear = 'Manufacturing year cannot be in the future'
        }
        if (!vehicle.mileage || Number(vehicle.mileage) < 0) nextErrors.mileage = 'Mileage must be positive'
        if (!vehicle.insuranceProvider.trim()) nextErrors.insuranceProvider = 'Insurance provider is required'
        if (!vehicle.insuranceExpiryDate) {
            nextErrors.insuranceExpiryDate = 'Insurance expiry date is required'
        } else if (vehicle.insuranceExpiryDate < todayIso()) {
            nextErrors.insuranceExpiryDate = 'Insurance expiry cannot be in the past'
        }

        if (!service.problemDescription || service.problemDescription.trim().length < 50) {
            nextErrors.problemDescription = 'Problem description must be at least 50 characters'
        }
        if (!service.estimatedBudget || Number(service.estimatedBudget) <= 0) {
            nextErrors.estimatedBudget = 'Estimated budget must be positive'
        }
        if (!service.expectedCompletionDate) {
            nextErrors.expectedCompletionDate = 'Expected completion date is required'
        } else if (service.expectedCompletionDate < intakeDate) {
            nextErrors.expectedCompletionDate = 'Expected completion cannot be before intake date'
        }
        if (!service.assignedTechnician.trim()) nextErrors.assignedTechnician = 'Assigned technician is required'
        if (!service.laborCost || Number(service.laborCost) < 0) nextErrors.laborCost = 'Labor cost must be positive'
        if (service.customerApprovalRequired && !service.approvalStatus) {
            nextErrors.approvalStatus = 'Approval status is required'
        }
        if (!service.serviceAgreementConfirmed) {
            nextErrors.serviceAgreementConfirmed = 'Service agreement must be confirmed'
        }

        if (!internal.branchLocation.trim()) nextErrors.branchLocation = 'Branch location is required'
        if (!internal.serviceAdvisor.trim()) nextErrors.serviceAdvisor = 'Service advisor is required'
        if (!internal.custodian.trim()) nextErrors.custodian = 'Custodian is required'

        setErrors(nextErrors)
        return Object.keys(nextErrors).length === 0
    }

    const buildPayload = () => ({
        workOrderNumber,
        intakeTimestamp,
        customer: {
            ...form.customer,
            nic: form.customer.nic.trim(),
            email: form.customer.email.trim(),
        },
        vehicle: {
            ...form.vehicle,
            manufacturingYear: Number(form.vehicle.manufacturingYear) || null,
            mileage: Number(form.vehicle.mileage) || 0,
        },
        service: {
            ...form.service,
            estimatedBudget: Number(form.service.estimatedBudget) || 0,
            laborCost: Number(form.service.laborCost) || 0,
            partsRequired: form.service.partsRequired.map((part) => ({
                ...part,
                quantity: Number(part.quantity) || 0,
                unitPrice: Number(part.unitPrice) || 0,
            })),
        },
        internal: {
            ...form.internal,
            vatPercentage: Number(form.internal.vatPercentage) || 0,
            discountPercentage: Number(form.internal.discountPercentage) || 0,
        },
    })

    const handleSubmit = async (event) => {
        event.preventDefault()
        setSubmitMessage('')
        if (!validate()) {
            setSubmitState('invalid')
            return
        }
        setSubmitState('submitting')
        try {
            const response = await createServiceIntake(buildPayload())
            setSubmitState('submitted')
            setSubmitMessage(`Saved intake ${response.workOrderNumber}`)
        } catch (err) {
            const message = err?.response?.data?.message || 'Failed to submit intake.'
            setSubmitState('invalid')
            setSubmitMessage(message)
        }
    }

    return (
        <section className="intake-page">
            <header className="intake-header">
                <div>
                    <h1>Service Intake Form</h1>
                    <p>Capture customer, vehicle, service, and internal details in one flow.</p>
                </div>
                <div className="badge">
                    <div className="badge-label">Work Order</div>
                    <div className="badge-value">{workOrderNumber}</div>
                </div>
            </header>

            <form className="intake-form" onSubmit={handleSubmit}>
                <section className="section-card">
                    <div className="section-title">Customer Details</div>
                    <div className="form-grid">
                        <label className="field">
                            <span>Full Name</span>
                            <input value={form.customer.fullName} onChange={(e) => updateField('customer', 'fullName', e.target.value)} />
                            {errors.fullName ? <small className="error-text">{errors.fullName}</small> : null}
                        </label>
                        <label className="field">
                            <span>NIC / National ID</span>
                            <input value={form.customer.nic} onChange={(e) => updateField('customer', 'nic', e.target.value)} />
                            {errors.nic ? <small className="error-text">{errors.nic}</small> : null}
                        </label>
                        <label className="field">
                            <span>Primary Contact Number</span>
                            <input value={form.customer.primaryPhone} onChange={(e) => updateField('customer', 'primaryPhone', e.target.value)} />
                            {errors.primaryPhone ? <small className="error-text">{errors.primaryPhone}</small> : null}
                        </label>
                        <label className="field">
                            <span>Secondary Contact</span>
                            <input value={form.customer.secondaryPhone} onChange={(e) => updateField('customer', 'secondaryPhone', e.target.value)} />
                            {errors.secondaryPhone ? <small className="error-text">{errors.secondaryPhone}</small> : null}
                        </label>
                        <label className="field">
                            <span>Email</span>
                            <input type="email" value={form.customer.email} onChange={(e) => updateField('customer', 'email', e.target.value)} />
                            {errors.email ? <small className="error-text">{errors.email}</small> : null}
                        </label>
                        <label className="field">
                            <span>Street</span>
                            <input value={form.customer.addressStreet} onChange={(e) => updateField('customer', 'addressStreet', e.target.value)} />
                            {errors.addressStreet ? <small className="error-text">{errors.addressStreet}</small> : null}
                        </label>
                        <label className="field">
                            <span>City</span>
                            <input value={form.customer.addressCity} onChange={(e) => updateField('customer', 'addressCity', e.target.value)} />
                            {errors.addressCity ? <small className="error-text">{errors.addressCity}</small> : null}
                        </label>
                        <label className="field">
                            <span>Postal Code</span>
                            <input value={form.customer.addressPostal} onChange={(e) => updateField('customer', 'addressPostal', e.target.value)} />
                            {errors.addressPostal ? <small className="error-text">{errors.addressPostal}</small> : null}
                        </label>
                        <label className="field">
                            <span>Customer Type</span>
                            <select value={form.customer.customerType} onChange={(e) => updateField('customer', 'customerType', e.target.value)}>
                                <option value="INDIVIDUAL">Individual</option>
                                <option value="CORPORATE">Corporate</option>
                            </select>
                        </label>
                        {form.customer.customerType === 'CORPORATE' ? (
                            <>
                                <label className="field">
                                    <span>Company Registration Number</span>
                                    <input value={form.customer.companyRegNo} onChange={(e) => updateField('customer', 'companyRegNo', e.target.value)} />
                                    {errors.companyRegNo ? <small className="error-text">{errors.companyRegNo}</small> : null}
                                </label>
                                <label className="field">
                                    <span>Tax Identification Number</span>
                                    <input value={form.customer.taxId} onChange={(e) => updateField('customer', 'taxId', e.target.value)} />
                                </label>
                            </>
                        ) : null}
                        <label className="field">
                            <span>Customer Since</span>
                            <input type="date" value={form.customer.customerSince} onChange={(e) => updateField('customer', 'customerSince', e.target.value)} />
                            {errors.customerSince ? <small className="error-text">{errors.customerSince}</small> : null}
                        </label>
                        <label className="field">
                            <span>Preferred Contact Method</span>
                            <select value={form.customer.preferredContactMethod} onChange={(e) => updateField('customer', 'preferredContactMethod', e.target.value)}>
                                <option value="PHONE">Phone</option>
                                <option value="EMAIL">Email</option>
                                <option value="SMS">SMS</option>
                                <option value="WHATSAPP">WhatsApp</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Emergency Contact Name</span>
                            <input value={form.customer.emergencyContactName} onChange={(e) => updateField('customer', 'emergencyContactName', e.target.value)} />
                            {errors.emergencyContactName ? <small className="error-text">{errors.emergencyContactName}</small> : null}
                        </label>
                        <label className="field">
                            <span>Emergency Contact Phone</span>
                            <input value={form.customer.emergencyContactPhone} onChange={(e) => updateField('customer', 'emergencyContactPhone', e.target.value)} />
                            {errors.emergencyContactPhone ? <small className="error-text">{errors.emergencyContactPhone}</small> : null}
                        </label>
                    </div>
                </section>

                <section className="section-card">
                    <div className="section-title">Vehicle Details</div>
                    <div className="form-grid">
                        <label className="field">
                            <span>Vehicle Name</span>
                            <input value={form.vehicle.vehicleName} onChange={(e) => updateField('vehicle', 'vehicleName', e.target.value)} />
                            {errors.vehicleName ? <small className="error-text">{errors.vehicleName}</small> : null}
                        </label>
                        <label className="field">
                            <span>Registration Number</span>
                            <input value={form.vehicle.registrationNumber} onChange={(e) => updateField('vehicle', 'registrationNumber', e.target.value)} />
                            {errors.registrationNumber ? <small className="error-text">{errors.registrationNumber}</small> : null}
                        </label>
                        <label className="field">
                            <span>Chassis Number</span>
                            <input value={form.vehicle.chassisNumber} onChange={(e) => updateField('vehicle', 'chassisNumber', e.target.value)} />
                            {errors.chassisNumber ? <small className="error-text">{errors.chassisNumber}</small> : null}
                        </label>
                        <label className="field">
                            <span>Engine Number</span>
                            <input value={form.vehicle.engineNumber} onChange={(e) => updateField('vehicle', 'engineNumber', e.target.value)} />
                            {errors.engineNumber ? <small className="error-text">{errors.engineNumber}</small> : null}
                        </label>
                        <label className="field">
                            <span>Brand</span>
                            <input value={form.vehicle.brand} onChange={(e) => updateField('vehicle', 'brand', e.target.value)} />
                            {errors.brand ? <small className="error-text">{errors.brand}</small> : null}
                        </label>
                        <label className="field">
                            <span>Model</span>
                            <input value={form.vehicle.model} onChange={(e) => updateField('vehicle', 'model', e.target.value)} />
                            {errors.model ? <small className="error-text">{errors.model}</small> : null}
                        </label>
                        <label className="field">
                            <span>Manufacturing Year</span>
                            <input type="number" value={form.vehicle.manufacturingYear} onChange={(e) => updateField('vehicle', 'manufacturingYear', e.target.value)} />
                            {errors.manufacturingYear ? <small className="error-text">{errors.manufacturingYear}</small> : null}
                        </label>
                        <label className="field">
                            <span>Vehicle Type</span>
                            <select value={form.vehicle.vehicleType} onChange={(e) => updateField('vehicle', 'vehicleType', e.target.value)}>
                                <option value="SEDAN">Sedan</option>
                                <option value="SUV">SUV</option>
                                <option value="HATCHBACK">Hatchback</option>
                                <option value="VAN">Van</option>
                                <option value="TRUCK">Truck</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Fuel Type</span>
                            <select value={form.vehicle.fuelType} onChange={(e) => updateField('vehicle', 'fuelType', e.target.value)}>
                                <option value="PETROL">Petrol</option>
                                <option value="DIESEL">Diesel</option>
                                <option value="HYBRID">Hybrid</option>
                                <option value="ELECTRIC">Electric</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Transmission</span>
                            <select value={form.vehicle.transmissionType} onChange={(e) => updateField('vehicle', 'transmissionType', e.target.value)}>
                                <option value="AUTO">Automatic</option>
                                <option value="MANUAL">Manual</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Mileage</span>
                            <input type="number" value={form.vehicle.mileage} onChange={(e) => updateField('vehicle', 'mileage', e.target.value)} />
                            {errors.mileage ? <small className="error-text">{errors.mileage}</small> : null}
                        </label>
                        <label className="field">
                            <span>Color</span>
                            <input value={form.vehicle.color} onChange={(e) => updateField('vehicle', 'color', e.target.value)} />
                        </label>
                        <label className="field">
                            <span>Insurance Provider</span>
                            <input value={form.vehicle.insuranceProvider} onChange={(e) => updateField('vehicle', 'insuranceProvider', e.target.value)} />
                            {errors.insuranceProvider ? <small className="error-text">{errors.insuranceProvider}</small> : null}
                        </label>
                        <label className="field">
                            <span>Insurance Expiry Date</span>
                            <input type="date" value={form.vehicle.insuranceExpiryDate} onChange={(e) => updateField('vehicle', 'insuranceExpiryDate', e.target.value)} />
                            {errors.insuranceExpiryDate ? <small className="error-text">{errors.insuranceExpiryDate}</small> : null}
                        </label>
                        <label className="field">
                            <span>Warranty Status</span>
                            <select value={form.vehicle.warrantyStatus} onChange={(e) => updateField('vehicle', 'warrantyStatus', e.target.value)}>
                                <option value="IN">In Warranty</option>
                                <option value="OUT">Out of Warranty</option>
                                <option value="UNKNOWN">Unknown</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Last Service Date</span>
                            <input type="date" value={form.vehicle.lastServiceDate} onChange={(e) => updateField('vehicle', 'lastServiceDate', e.target.value)} />
                        </label>
                    </div>
                </section>

                <section className="section-card">
                    <div className="section-title">Service Details</div>
                    <div className="form-grid">
                        <label className="field">
                            <span>Service Type</span>
                            <select value={form.service.serviceType} onChange={(e) => updateField('service', 'serviceType', e.target.value)}>
                                <option value="FULL_SERVICE">Full Service</option>
                                <option value="ENGINE">Engine</option>
                                <option value="BRAKE">Brake</option>
                                <option value="ELECTRICAL">Electrical</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Service Priority</span>
                            <select value={form.service.servicePriority} onChange={(e) => updateField('service', 'servicePriority', e.target.value)}>
                                <option value="LOW">Low</option>
                                <option value="NORMAL">Normal</option>
                                <option value="HIGH">High</option>
                                <option value="URGENT">Urgent</option>
                            </select>
                        </label>
                        <label className="field full">
                            <span>Problem Description</span>
                            <textarea
                                rows="4"
                                value={form.service.problemDescription}
                                onChange={(e) => updateField('service', 'problemDescription', e.target.value)}
                            />
                            {errors.problemDescription ? <small className="error-text">{errors.problemDescription}</small> : null}
                        </label>
                        <label className="field">
                            <span>Estimated Budget</span>
                            <input type="number" step="0.01" value={form.service.estimatedBudget} onChange={(e) => updateField('service', 'estimatedBudget', e.target.value)} />
                            {errors.estimatedBudget ? <small className="error-text">{errors.estimatedBudget}</small> : null}
                        </label>
                        <label className="field">
                            <span>Expected Completion Date</span>
                            <input type="date" value={form.service.expectedCompletionDate} onChange={(e) => updateField('service', 'expectedCompletionDate', e.target.value)} />
                            {errors.expectedCompletionDate ? <small className="error-text">{errors.expectedCompletionDate}</small> : null}
                        </label>
                        <label className="field">
                            <span>Assigned Technician</span>
                            <input value={form.service.assignedTechnician} onChange={(e) => updateField('service', 'assignedTechnician', e.target.value)} />
                            {errors.assignedTechnician ? <small className="error-text">{errors.assignedTechnician}</small> : null}
                        </label>
                    </div>

                    <div className="parts-header">
                        <div>Parts Required</div>
                        <button className="btn ghost" type="button" onClick={addPart}>Add Part</button>
                    </div>
                    {form.service.partsRequired.map((part, index) => (
                        <div className="part-row" key={`part-${index}`}>
                            <input
                                placeholder="Part name"
                                value={part.name}
                                onChange={(e) => updatePart(index, 'name', e.target.value)}
                            />
                            <input
                                type="number"
                                min="1"
                                value={part.quantity}
                                onChange={(e) => updatePart(index, 'quantity', e.target.value)}
                            />
                            <input
                                type="number"
                                step="0.01"
                                value={part.unitPrice}
                                onChange={(e) => updatePart(index, 'unitPrice', e.target.value)}
                            />
                            <button className="btn ghost" type="button" onClick={() => removePart(index)}>Remove</button>
                        </div>
                    ))}

                    <div className="form-grid">
                        <label className="field">
                            <span>Labor Cost</span>
                            <input type="number" step="0.01" value={form.service.laborCost} onChange={(e) => updateField('service', 'laborCost', e.target.value)} />
                            {errors.laborCost ? <small className="error-text">{errors.laborCost}</small> : null}
                        </label>
                        <label className="field">
                            <span>Parts Cost</span>
                            <input className="readonly" value={partsCost.toFixed(2)} readOnly />
                        </label>
                        <label className="field">
                            <span>Total Cost</span>
                            <input className="readonly" value={totalCost.toFixed(2)} readOnly />
                        </label>
                    </div>

                    <div className="form-grid">
                        <label className="field inline">
                            <span>Customer Approval Required</span>
                            <select
                                value={form.service.customerApprovalRequired ? 'yes' : 'no'}
                                onChange={(e) => updateField('service', 'customerApprovalRequired', e.target.value === 'yes')}
                            >
                                <option value="yes">Yes</option>
                                <option value="no">No</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>Approval Status</span>
                            <select
                                value={form.service.customerApprovalRequired ? form.service.approvalStatus : 'NOT_REQUIRED'}
                                onChange={(e) => updateField('service', 'approvalStatus', e.target.value)}
                                disabled={!form.service.customerApprovalRequired}
                            >
                                <option value="PENDING">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="REJECTED">Rejected</option>
                                <option value="NOT_REQUIRED">Not Required</option>
                            </select>
                            {errors.approvalStatus ? <small className="error-text">{errors.approvalStatus}</small> : null}
                        </label>
                        <label className="field inline">
                            <span>Service Agreement Confirmation</span>
                            <input
                                type="checkbox"
                                checked={form.service.serviceAgreementConfirmed}
                                onChange={(e) => updateField('service', 'serviceAgreementConfirmed', e.target.checked)}
                            />
                            {errors.serviceAgreementConfirmed ? (
                                <small className="error-text">{errors.serviceAgreementConfirmed}</small>
                            ) : null}
                        </label>
                    </div>
                </section>

                <section className="section-card">
                    <div className="section-title">Internal / Company Details</div>
                    <div className="form-grid">
                        <label className="field">
                            <span>Branch Location</span>
                            <input value={form.internal.branchLocation} onChange={(e) => updateField('internal', 'branchLocation', e.target.value)} />
                            {errors.branchLocation ? <small className="error-text">{errors.branchLocation}</small> : null}
                        </label>
                        <label className="field">
                            <span>Service Advisor</span>
                            <input value={form.internal.serviceAdvisor} onChange={(e) => updateField('internal', 'serviceAdvisor', e.target.value)} />
                            {errors.serviceAdvisor ? <small className="error-text">{errors.serviceAdvisor}</small> : null}
                        </label>
                        <label className="field">
                            <span>Custodian</span>
                            <input value={form.internal.custodian} onChange={(e) => updateField('internal', 'custodian', e.target.value)} />
                            {errors.custodian ? <small className="error-text">{errors.custodian}</small> : null}
                        </label>
                        <label className="field">
                            <span>Work Order Number</span>
                            <input className="readonly" value={workOrderNumber} readOnly />
                        </label>
                        <label className="field">
                            <span>Intake Timestamp</span>
                            <input className="readonly" value={intakeTimestamp} readOnly />
                        </label>
                        <label className="field">
                            <span>Payment Method</span>
                            <select value={form.internal.paymentMethod} onChange={(e) => updateField('internal', 'paymentMethod', e.target.value)}>
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                                <option value="BANK">Bank Transfer</option>
                                <option value="ONLINE">Online</option>
                            </select>
                        </label>
                        <label className="field">
                            <span>VAT Percentage</span>
                            <input type="number" value={form.internal.vatPercentage} onChange={(e) => updateField('internal', 'vatPercentage', e.target.value)} />
                        </label>
                        <label className="field">
                            <span>Discount Percentage</span>
                            <input type="number" value={form.internal.discountPercentage} onChange={(e) => updateField('internal', 'discountPercentage', e.target.value)} />
                        </label>
                        <label className="field">
                            <span>Final Payable Amount</span>
                            <input className="readonly" value={finalPayable.toFixed(2)} readOnly />
                        </label>
                        <label className="field full">
                            <span>Internal Notes</span>
                            <textarea
                                rows="3"
                                value={form.internal.internalNotes}
                                onChange={(e) => updateField('internal', 'internalNotes', e.target.value)}
                            />
                        </label>
                    </div>
                </section>

                <div className="form-footer">
                    {submitState === 'submitted' ? (
                        <span className="success-text">{submitMessage}</span>
                    ) : submitState === 'invalid' ? (
                        <span className="error-text">{submitMessage || 'Please fix the highlighted fields.'}</span>
                    ) : null}
                    <button className="btn primary" type="submit" disabled={submitState === 'submitting'}>
                        {submitState === 'submitting' ? 'Submitting...' : 'Submit Intake'}
                    </button>
                </div>
            </form>
        </section>
    )
}
