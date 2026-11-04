package Group5.WarehouseManagement.Mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import Group5.WarehouseManagement.DTO.Request.ImportTicketDetailRequest;
import Group5.WarehouseManagement.DTO.Request.ImportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ImportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ImportTicketResponse;
import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.ImportTicket;
import Group5.WarehouseManagement.Entity.ImportTicketDetail;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.Supplier;
import Group5.WarehouseManagement.Entity.User;

@Component
public class ImportTicketMapper {

    /** Phiếu mới lập thì nhập kho ngay nên trạng thái là COMPLETED. Chi tiết và tổng tiền do Service thêm. */
    public ImportTicket toEntity(ImportTicketRequest req, Supplier supplier, User employee, Branch branch) {
        return ImportTicket.builder()
                .supplier(supplier)
                .employee(employee)
                .branch(branch)
                .status(ImportTicket.ImportStatus.COMPLETED)
                .notes(blankToNull(req.getNotes()))
                .build();
    }

    public ImportTicketDetail toDetailEntity(ImportTicketDetailRequest req, Product product, Batch batch) {
        return ImportTicketDetail.builder()
                .product(product)
                .batch(batch)
                .quantity(req.getQuantity())
                .unitPrice(req.getUnitPrice())
                .build();
    }

    /** Đầy đủ chi tiết, dùng cho xem chi tiết và in phiếu. */
    public ImportTicketResponse toResponse(ImportTicket ticket) {
        List<ImportTicketDetailResponse> details = ticket.getDetails().stream()
                .map(this::toDetailResponse)
                .toList();
        int totalQuantity = ticket.getDetails().stream()
                .mapToInt(d -> d.getQuantity() == null ? 0 : d.getQuantity())
                .sum();

        ImportTicketResponse res = toSummary(ticket);
        res.setDetails(details);
        res.setTotalQuantity(totalQuantity);
        return res;
    }

    /** Không kèm chi tiết, dùng cho danh sách lịch sử. */
    public ImportTicketResponse toSummary(ImportTicket ticket) {
        Supplier s = ticket.getSupplier();
        User e = ticket.getEmployee();
        Branch b = ticket.getBranch();
        return ImportTicketResponse.builder()
                .receiptId(ticket.getReceiptId())
                .receiptDate(ticket.getReceiptDate())
                .status(ticket.getStatus() != null ? ticket.getStatus().name() : null)
                .notes(ticket.getNotes())
                .totalAmount(ticket.getTotalAmount())
                .supplierId(s != null ? s.getId() : null)
                .supplierName(s != null ? s.getName() : null)
                .supplierPhone(s != null ? s.getPhone() : null)
                .supplierAddress(s != null ? s.getAddress() : null)
                .employeeId(e != null ? e.getUserId() : null)
                .employeeName(e != null ? e.getFullName() : null)
                .branchId(b != null ? b.getBranchId() : null)
                .branchName(b != null ? b.getBranchName() : null)
                .build();
    }

    public ImportTicketDetailResponse toDetailResponse(ImportTicketDetail d) {
        Product p = d.getProduct();
        Batch batch = d.getBatch();
        return ImportTicketDetailResponse.builder()
                .id(d.getId())
                .productId(p != null ? p.getProductId() : null)
                .sku(p != null ? p.getSku() : null)
                .productName(p != null ? p.getProductName() : null)
                .unit(p != null ? p.getUnit() : null)
                .batchId(batch != null ? batch.getBatchId() : null)
                .batchCode(batch != null ? batch.getBatchCode() : null)
                .manufactureDate(batch != null ? batch.getManufactureDate() : null)
                .expiryDate(batch != null ? batch.getExpiryDate() : null)
                .quantity(d.getQuantity())
                .unitPrice(d.getUnitPrice())
                .subtotal(d.getSubtotal())
                .build();
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}