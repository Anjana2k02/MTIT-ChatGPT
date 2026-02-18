package com.mtit.app.dto.intake;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public class ServiceIntakeRequest {

    private String workOrderNumber;
    private String intakeTimestamp;

    @Valid
    @NotNull(message = "Customer details are required")
    private CustomerRequest customer;

    @Valid
    @NotNull(message = "Vehicle details are required")
    private VehicleRequest vehicle;

    @Valid
    @NotNull(message = "Service details are required")
    private ServiceRequest service;

    @Valid
    @NotNull(message = "Internal details are required")
    private InternalRequest internal;

    public String getWorkOrderNumber() {
        return workOrderNumber;
    }

    public void setWorkOrderNumber(String workOrderNumber) {
        this.workOrderNumber = workOrderNumber;
    }

    public String getIntakeTimestamp() {
        return intakeTimestamp;
    }

    public void setIntakeTimestamp(String intakeTimestamp) {
        this.intakeTimestamp = intakeTimestamp;
    }

    public CustomerRequest getCustomer() {
        return customer;
    }

    public void setCustomer(CustomerRequest customer) {
        this.customer = customer;
    }

    public VehicleRequest getVehicle() {
        return vehicle;
    }

    public void setVehicle(VehicleRequest vehicle) {
        this.vehicle = vehicle;
    }

    public ServiceRequest getService() {
        return service;
    }

    public void setService(ServiceRequest service) {
        this.service = service;
    }

    public InternalRequest getInternal() {
        return internal;
    }

    public void setInternal(InternalRequest internal) {
        this.internal = internal;
    }
}
