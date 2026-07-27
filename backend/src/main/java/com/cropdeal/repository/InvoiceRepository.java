package com.cropdeal.repository;

import com.cropdeal.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
    List<Invoice> findByDealerId(UUID dealerId);
    List<Invoice> findByFarmerId(UUID farmerId);
    List<Invoice> findByDealerIdOrFarmerId(UUID dealerId, UUID farmerId);
}
