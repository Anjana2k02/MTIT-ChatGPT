package com.mtit.app.service;

import com.mtit.app.dto.intake.ServiceIntakeRequest;
import com.mtit.app.dto.intake.ServiceIntakeResponse;

public interface ServiceIntakeService {
    ServiceIntakeResponse create(ServiceIntakeRequest request);
}
