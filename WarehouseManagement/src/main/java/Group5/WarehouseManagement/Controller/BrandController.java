package Group5.WarehouseManagement.Controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import Group5.WarehouseManagement.Entity.Brand;
import Group5.WarehouseManagement.Entity.Supplier;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.BrandRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.SupplierRepository;
import lombok.RequiredArgsConstructor;

/**
 * Xem danh sách thương hiệu: mọi tài khoản đã đăng nhập (MANAGER, STAFF).
 * Thêm / Sửa / Xóa thương hiệu: chỉ ADMIN và MANAGER (STAFF chỉ được xem).
 */
@RestController
@RequestMapping("/api/brands")
@RequiredArgsConstructor
public class BrandController {

    private final BrandRepository brandRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getAll() {
        var allProducts = productRepository.findAll();
        List<Map<String, Object>> result = brandRepository.findAll().stream()
                .map(b -> {
                    long pCount = allProducts.stream()
                            .filter(p -> p.getBrand() != null && p.getBrand().equalsIgnoreCase(b.getBrandName()))
                            .count();
                    return toMap(b, pCount);
                })
                .toList();
        return ResponseEntity.ok(result);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Transactional
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        String brandName = body.get("brandName") != null ? String.valueOf(body.get("brandName")).trim() : "";
        if (brandName.isBlank()) {
            throw new BadRequestException("Tên thương hiệu không được để trống");
        }
        if (brandRepository.existsByBrandNameIgnoreCase(brandName)) {
            throw new DuplicateResourceException("Thương hiệu '" + brandName + "' đã tồn tại trên hệ thống");
        }

        Supplier supplier = resolveSupplier(body.get("supplierId"));
        String brandCode = body.get("brandCode") != null ? String.valueOf(body.get("brandCode")).trim().toUpperCase() : "";
        if (brandCode.isBlank()) {
            String clean = brandName.toUpperCase().replaceAll("[^A-Z0-9]", "");
            brandCode = "TH-" + (clean.isEmpty() ? "BRAND" : clean.substring(0, Math.min(6, clean.length())));
        }

        Brand brand = Brand.builder()
                .brandCode(brandCode)
                .brandName(brandName)
                .supplier(supplier)
                .country(body.get("country") != null ? String.valueOf(body.get("country")).trim() : "Quốc tế")
                .description(body.get("description") != null ? String.valueOf(body.get("description")).trim() : "")
                .status("ACTIVE")
                .build();

        Brand saved = brandRepository.save(brand);
        return ResponseEntity.status(HttpStatus.CREATED).body(toMap(saved, 0L));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Transactional
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu với id = " + id));

        if (body.get("brandName") != null) {
            String brandName = String.valueOf(body.get("brandName")).trim();
            if (brandName.isBlank()) {
                throw new BadRequestException("Tên thương hiệu không được để trống");
            }
            if (brandRepository.existsByBrandNameIgnoreCaseAndBrandIdNot(brandName, id)) {
                throw new DuplicateResourceException("Thương hiệu '" + brandName + "' đã tồn tại trên hệ thống");
            }
            brand.setBrandName(brandName);
        }
        if (body.containsKey("supplierId")) {
            brand.setSupplier(resolveSupplier(body.get("supplierId")));
        }
        if (body.get("country") != null) {
            brand.setCountry(String.valueOf(body.get("country")).trim());
        }
        if (body.get("description") != null) {
            brand.setDescription(String.valueOf(body.get("description")).trim());
        }
        if (body.get("status") != null) {
            brand.setStatus(String.valueOf(body.get("status")).trim());
        }

        Brand saved = brandRepository.save(brand);
        return ResponseEntity.ok(toMap(saved, 0L));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Transactional
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu với id = " + id));
        brandRepository.delete(brand);
        return ResponseEntity.ok(Map.of("message", "Xóa thương hiệu thành công"));
    }

    private Supplier resolveSupplier(Object rawId) {
        if (rawId == null || String.valueOf(rawId).isBlank()) {
            return null;
        }
        Long supplierId = Long.valueOf(String.valueOf(rawId));
        return supplierRepository.findById(supplierId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà cung cấp với id = " + supplierId));
    }

    private Map<String, Object> toMap(Brand b, long productCount) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("brandId", b.getBrandId());
        m.put("brandCode", b.getBrandCode());
        m.put("brandName", b.getBrandName());
        m.put("supplierId", b.getSupplier() != null ? b.getSupplier().getId() : null);
        m.put("supplierName", b.getSupplier() != null ? b.getSupplier().getName() : null);
        m.put("country", b.getCountry());
        m.put("description", b.getDescription());
        m.put("status", b.getStatus());
        m.put("productCount", productCount);
        return m;
    }
}
