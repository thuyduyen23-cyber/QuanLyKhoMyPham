package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;

import Group5.WarehouseManagement.DTO.Request.SupplierRequest;
import Group5.WarehouseManagement.DTO.Response.SupplierResponse;
import Group5.WarehouseManagement.Entity.Supplier;

@Component
public class SupplierMapper {

    public Supplier toEntity(SupplierRequest req) {
        return Supplier.builder()
                .name(req.getName().trim())
                .phone(blankToNull(req.getPhone()))
                .email(blankToNull(req.getEmail()))
                .address(blankToNull(req.getAddress()))
                .isActive(req.getIsActive() != null ? req.getIsActive() : true)
                .build();
    }

    public void updateEntity(Supplier supplier, SupplierRequest req) {
        supplier.setName(req.getName().trim());
        supplier.setPhone(blankToNull(req.getPhone()));
        supplier.setEmail(blankToNull(req.getEmail()));
        supplier.setAddress(blankToNull(req.getAddress()));
        if (req.getIsActive() != null) {
            supplier.setIsActive(req.getIsActive());
        }
    }

    public SupplierResponse toResponse(Supplier supplier) {
        return SupplierResponse.builder()
                .id(supplier.getId())
                .name(supplier.getName())
                .phone(supplier.getPhone())
                .email(supplier.getEmail())
                .address(supplier.getAddress())
                .isActive(supplier.getIsActive() != null ? supplier.getIsActive() : true)
                .build();
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}