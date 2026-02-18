package com.mtit.app.repository;

import com.mtit.app.model.ServiceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceRecordRepository extends JpaRepository<ServiceRecord, Long> {
    long countByWorkOrderNumberStartingWith(String prefix);
}
