package com.mtit.app.dto.intake;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class ServiceRequest {

    @NotBlank(message = "Service type is required")
    private String serviceType;

    @NotBlank(message = "Service priority is required")
    private String servicePriority;

    @NotBlank(message = "Problem description is required")
    @Size(min = 50, message = "Problem description must be at least 50 characters")
    private String problemDescription;

    @NotNull(message = "Estimated budget is required")
    @DecimalMin(value = "0.01", message = "Estimated budget must be positive")
    private BigDecimal estimatedBudget;

    @NotNull(message = "Expected completion date is required")
    private LocalDate expectedCompletionDate;

    @NotBlank(message = "Assigned technician is required")
    private String assignedTechnician;

    @Valid
    private List<PartRequest> partsRequired = new ArrayList<>();

    @NotNull(message = "Labor cost is required")
    @DecimalMin(value = "0.0", message = "Labor cost must be positive")
    private BigDecimal laborCost;

    private boolean customerApprovalRequired;

    private String approvalStatus;

    private boolean serviceAgreementConfirmed;

    public String getServiceType() {
        return serviceType;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public String getServicePriority() {
        return servicePriority;
    }

    public void setServicePriority(String servicePriority) {
        this.servicePriority = servicePriority;
    }

    public String getProblemDescription() {
        return problemDescription;
    }

    public void setProblemDescription(String problemDescription) {
        this.problemDescription = problemDescription;
    }

    public BigDecimal getEstimatedBudget() {
        return estimatedBudget;
    }

    public void setEstimatedBudget(BigDecimal estimatedBudget) {
        this.estimatedBudget = estimatedBudget;
    }

    public LocalDate getExpectedCompletionDate() {
        return expectedCompletionDate;
    }

    public void setExpectedCompletionDate(LocalDate expectedCompletionDate) {
        this.expectedCompletionDate = expectedCompletionDate;
    }

    public String getAssignedTechnician() {
        return assignedTechnician;
    }

    public void setAssignedTechnician(String assignedTechnician) {
        this.assignedTechnician = assignedTechnician;
    }

    public List<PartRequest> getPartsRequired() {
        return partsRequired;
    }

    public void setPartsRequired(List<PartRequest> partsRequired) {
        this.partsRequired = partsRequired;
    }

    public BigDecimal getLaborCost() {
        return laborCost;
    }

    public void setLaborCost(BigDecimal laborCost) {
        this.laborCost = laborCost;
    }

    public boolean isCustomerApprovalRequired() {
        return customerApprovalRequired;
    }

    public void setCustomerApprovalRequired(boolean customerApprovalRequired) {
        this.customerApprovalRequired = customerApprovalRequired;
    }

    public String getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(String approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public boolean isServiceAgreementConfirmed() {
        return serviceAgreementConfirmed;
    }

    public void setServiceAgreementConfirmed(boolean serviceAgreementConfirmed) {
        this.serviceAgreementConfirmed = serviceAgreementConfirmed;
    }
}
