package com.mtit.app.service.impl;

import com.mtit.app.dto.intake.CustomerRequest;
import com.mtit.app.dto.intake.InternalRequest;
import com.mtit.app.dto.intake.PartRequest;
import com.mtit.app.dto.intake.ServiceIntakeRequest;
import com.mtit.app.dto.intake.ServiceIntakeResponse;
import com.mtit.app.dto.intake.ServiceRequest;
import com.mtit.app.dto.intake.VehicleRequest;
import com.mtit.app.model.Customer;
import com.mtit.app.model.PartItem;
import com.mtit.app.model.ServiceRecord;
import com.mtit.app.model.Vehicle;
import com.mtit.app.repository.CustomerRepository;
import com.mtit.app.repository.ServiceRecordRepository;
import com.mtit.app.repository.VehicleRepository;
import com.mtit.app.service.ServiceIntakeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class ServiceIntakeServiceImpl implements ServiceIntakeService {

    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;
    private final ServiceRecordRepository serviceRecordRepository;

    public ServiceIntakeServiceImpl(CustomerRepository customerRepository,
            VehicleRepository vehicleRepository,
            ServiceRecordRepository serviceRecordRepository) {
        this.customerRepository = customerRepository;
        this.vehicleRepository = vehicleRepository;
        this.serviceRecordRepository = serviceRecordRepository;
    }

    @Override
    @Transactional
    public ServiceIntakeResponse create(ServiceIntakeRequest request) {
        Customer customer = mapCustomer(request.getCustomer());
        Customer savedCustomer = customerRepository.save(customer);

        Vehicle vehicle = mapVehicle(request.getVehicle());
        vehicle.setCustomer(savedCustomer);
        Vehicle savedVehicle = vehicleRepository.save(vehicle);

        ServiceRecord serviceRecord = mapServiceRecord(request.getService(), request.getInternal());
        serviceRecord.setCustomer(savedCustomer);
        serviceRecord.setVehicle(savedVehicle);
        serviceRecord.setWorkOrderNumber(generateWorkOrderNumber());
        serviceRecord.setIntakeTimestamp(Instant.now());

        List<PartItem> partItems = mapParts(request.getService().getPartsRequired(), serviceRecord);
        serviceRecord.setParts(partItems);

        calculateTotals(serviceRecord);

        ServiceRecord savedRecord = serviceRecordRepository.save(serviceRecord);

        return new ServiceIntakeResponse(
                savedRecord.getId(),
                savedRecord.getWorkOrderNumber(),
                savedRecord.getIntakeTimestamp(),
                savedRecord.getTotalCost(),
                savedRecord.getFinalPayableAmount());
    }

    private Customer mapCustomer(CustomerRequest request) {
        Customer customer = new Customer();
        customer.setFullName(request.getFullName().trim());
        customer.setNic(request.getNic().trim());
        customer.setPrimaryPhone(request.getPrimaryPhone().trim());
        customer.setSecondaryPhone(safeTrim(request.getSecondaryPhone()));
        customer.setEmail(request.getEmail().trim().toLowerCase());
        customer.setAddressStreet(request.getAddressStreet().trim());
        customer.setAddressCity(request.getAddressCity().trim());
        customer.setAddressPostal(request.getAddressPostal().trim());
        customer.setCustomerType(request.getCustomerType());
        customer.setCompanyRegNo(safeTrim(request.getCompanyRegNo()));
        customer.setTaxId(safeTrim(request.getTaxId()));
        customer.setCustomerSince(request.getCustomerSince());
        customer.setPreferredContactMethod(request.getPreferredContactMethod());
        customer.setEmergencyContactName(request.getEmergencyContactName().trim());
        customer.setEmergencyContactPhone(request.getEmergencyContactPhone().trim());
        return customer;
    }

    private Vehicle mapVehicle(VehicleRequest request) {
        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleName(request.getVehicleName().trim());
        vehicle.setRegistrationNumber(request.getRegistrationNumber().trim().toUpperCase());
        vehicle.setChassisNumber(request.getChassisNumber().trim().toUpperCase());
        vehicle.setEngineNumber(request.getEngineNumber().trim().toUpperCase());
        vehicle.setBrand(request.getBrand().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setManufacturingYear(request.getManufacturingYear());
        vehicle.setVehicleType(request.getVehicleType());
        vehicle.setFuelType(request.getFuelType());
        vehicle.setTransmissionType(request.getTransmissionType());
        vehicle.setMileage(request.getMileage());
        vehicle.setColor(safeTrim(request.getColor()));
        vehicle.setInsuranceProvider(request.getInsuranceProvider().trim());
        vehicle.setInsuranceExpiryDate(request.getInsuranceExpiryDate());
        vehicle.setWarrantyStatus(request.getWarrantyStatus());
        vehicle.setLastServiceDate(request.getLastServiceDate());
        return vehicle;
    }

    private ServiceRecord mapServiceRecord(ServiceRequest serviceRequest, InternalRequest internalRequest) {
        ServiceRecord serviceRecord = new ServiceRecord();
        serviceRecord.setServiceType(serviceRequest.getServiceType());
        serviceRecord.setServicePriority(serviceRequest.getServicePriority());
        serviceRecord.setProblemDescription(serviceRequest.getProblemDescription().trim());
        serviceRecord.setEstimatedBudget(scale(serviceRequest.getEstimatedBudget()));
        serviceRecord.setExpectedCompletionDate(serviceRequest.getExpectedCompletionDate());
        serviceRecord.setAssignedTechnician(serviceRequest.getAssignedTechnician().trim());
        serviceRecord.setLaborCost(scale(serviceRequest.getLaborCost()));
        serviceRecord.setCustomerApprovalRequired(serviceRequest.isCustomerApprovalRequired());
        serviceRecord.setApprovalStatus(serviceRequest.getApprovalStatus());
        serviceRecord.setServiceAgreementConfirmed(serviceRequest.isServiceAgreementConfirmed());

        serviceRecord.setBranchLocation(internalRequest.getBranchLocation().trim());
        serviceRecord.setServiceAdvisor(internalRequest.getServiceAdvisor().trim());
        serviceRecord.setCustodian(internalRequest.getCustodian().trim());
        serviceRecord.setPaymentMethod(internalRequest.getPaymentMethod());
        serviceRecord.setVatPercentage(scale(internalRequest.getVatPercentage()));
        serviceRecord.setDiscountPercentage(scale(internalRequest.getDiscountPercentage()));
        serviceRecord.setInternalNotes(safeTrim(internalRequest.getInternalNotes()));

        return serviceRecord;
    }

    private List<PartItem> mapParts(List<PartRequest> parts, ServiceRecord serviceRecord) {
        if (parts == null || parts.isEmpty()) {
            return List.of();
        }
        return parts.stream().map(part -> {
            PartItem item = new PartItem();
            item.setServiceRecord(serviceRecord);
            item.setName(part.getName().trim());
            item.setQuantity(part.getQuantity());
            item.setUnitPrice(scale(part.getUnitPrice()));
            item.setLineTotal(scale(part.getUnitPrice().multiply(BigDecimal.valueOf(part.getQuantity()))));
            return item;
        }).toList();
    }

    private void calculateTotals(ServiceRecord record) {
        BigDecimal partsCost = record.getParts().stream()
                .map(PartItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        record.setPartsCost(scale(partsCost));
        BigDecimal totalCost = record.getLaborCost().add(partsCost);
        record.setTotalCost(scale(totalCost));

        BigDecimal vatValue = totalCost.multiply(record.getVatPercentage()).divide(BigDecimal.valueOf(100), 2,
                RoundingMode.HALF_UP);
        BigDecimal discountValue = totalCost.multiply(record.getDiscountPercentage()).divide(BigDecimal.valueOf(100), 2,
                RoundingMode.HALF_UP);
        BigDecimal finalPayable = totalCost.add(vatValue).subtract(discountValue);
        record.setFinalPayableAmount(scale(finalPayable));
    }

    private String generateWorkOrderNumber() {
        String prefix = "WO-" + LocalDate.now().getYear() + "-";
        long count = serviceRecordRepository.countByWorkOrderNumberStartingWith(prefix) + 1;
        return prefix + String.format("%04d", count);
    }

    private BigDecimal scale(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private String safeTrim(String value) {
        return value == null ? null : value.trim();
    }
}
