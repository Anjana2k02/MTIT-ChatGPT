package com.mtit.app.dto.intake;

import java.math.BigDecimal;
import java.time.Instant;

public class ServiceIntakeResponse {

    private Long serviceRecordId;
    private String workOrderNumber;
    private Instant intakeTimestamp;
    private BigDecimal totalCost;
    private BigDecimal finalPayableAmount;

    public ServiceIntakeResponse() {
    }

    public ServiceIntakeResponse(Long serviceRecordId, String workOrderNumber, Instant intakeTimestamp,
            BigDecimal totalCost, BigDecimal finalPayableAmount) {
        this.serviceRecordId = serviceRecordId;
        this.workOrderNumber = workOrderNumber;
        this.intakeTimestamp = intakeTimestamp;
        this.totalCost = totalCost;
        this.finalPayableAmount = finalPayableAmount;
    }

    public Long getServiceRecordId() {
        return serviceRecordId;
    }

    public void setServiceRecordId(Long serviceRecordId) {
        this.serviceRecordId = serviceRecordId;
    }

    public String getWorkOrderNumber() {
        return workOrderNumber;
    }

    public void setWorkOrderNumber(String workOrderNumber) {
        this.workOrderNumber = workOrderNumber;
    }

    public Instant getIntakeTimestamp() {
        return intakeTimestamp;
    }

    public void setIntakeTimestamp(Instant intakeTimestamp) {
        this.intakeTimestamp = intakeTimestamp;
    }

    public BigDecimal getTotalCost() {
        return totalCost;
    }

    public void setTotalCost(BigDecimal totalCost) {
        this.totalCost = totalCost;
    }

    public BigDecimal getFinalPayableAmount() {
        return finalPayableAmount;
    }

    public void setFinalPayableAmount(BigDecimal finalPayableAmount) {
        this.finalPayableAmount = finalPayableAmount;
    }
}
