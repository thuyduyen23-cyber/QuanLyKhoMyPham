package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;

import Group5.WarehouseManagement.DTO.Request.SupplierRequest;
import Group5.WarehouseManagement.DTO.Response.SupplierResponse;
import Group5.WarehouseManagement.Entity.Supplier;

@Component
public class SupplierMapper {

    public Supplier toEntity(SupplierRequest req) {
        return Supplier.builder()
                .supplierCode(blankToNull(req.getSupplierCode()))
                .name(req.getName().trim())
                .phone(blankToNull(req.getPhone()))
                .email(blankToNull(req.getEmail()))
                .address(blankToNull(req.getAddress()))
                .build();
    }

    public void updateEntity(Supplier supplier, SupplierRequest req) {
        if (req.getSupplierCode() != null) supplier.setSupplierCode(blankToNull(req.getSupplierCode()));
        supplier.setName(req.getName().trim());
        supplier.setPhone(blankToNull(req.getPhone()));
        supplier.setEmail(blankToNull(req.getEmail()));
        supplier.setAddress(blankToNull(req.getAddress()));
    }

    public SupplierResponse toResponse(Supplier supplier) {
        return SupplierResponse.builder()
                .id(supplier.getId())
                .supplierCode(supplier.getSupplierCode())
                .name(supplier.getName())
                .phone(supplier.getPhone())
                .email(supplier.getEmail())
                .address(supplier.getAddress())
                .build();
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}