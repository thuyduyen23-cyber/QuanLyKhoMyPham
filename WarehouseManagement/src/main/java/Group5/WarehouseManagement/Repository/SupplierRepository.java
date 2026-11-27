package Group5.WarehouseManagement.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.Supplier;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    // Sắp xếp/phân trang truyền qua Pageable, ví dụ Sort.by("name")
    Page<Supplier> findByNameContainingIgnoreCase(String name, Pageable pageable);

    @Query("""
           SELECT s FROM Supplier s
           WHERE LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR s.phone LIKE CONCAT('%', :keyword, '%')
              OR LOWER(s.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(s.address) LIKE LOWER(CONCAT('%', :keyword, '%'))
           """)
    Page<Supplier> search(@Param("keyword") String keyword, Pageable pageable);
    boolean existsByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
    boolean existsByPhone(String phone);
    boolean existsByPhoneAndIdNot(String phone, Long id);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    boolean existsByAddressIgnoreCase(String address);
    boolean existsByAddressIgnoreCaseAndIdNot(String address, Long id);
}