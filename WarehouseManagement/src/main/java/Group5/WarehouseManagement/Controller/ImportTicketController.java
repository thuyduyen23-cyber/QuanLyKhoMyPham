package Group5.WarehouseManagement.Controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import Group5.WarehouseManagement.DTO.Request.ImportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ImportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ImportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.Service.Implement.IImportTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Mọi tài khoản đã đăng nhập (ADMIN, MANAGER, STAFF) đều được lập và xem phiếu nhập. */
@RestController
@RequestMapping("/api/import-tickets")
@RequiredArgsConstructor
public class ImportTicketController {

    private final IImportTicketService importTicketService;

    @PostMapping
    public ResponseEntity<ImportTicketResponse> create(@Valid @RequestBody ImportTicketRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(importTicketService.create(request, authentication.getName()));
    }

    // Lịch sử nhập kho. Ngày theo định dạng yyyy-MM-dd, ví dụ ?from=2026-11-01&to=2026-11-30
    @GetMapping
    public ResponseEntity<PageResponse<ImportTicketResponse>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long supplierId,
            @RequestParam(required = false) Long branchId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "receiptDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ResponseEntity.ok(importTicketService.search(keyword, from, to, supplierId, branchId,
                status, page, size, sortBy, direction));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ImportTicketResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(importTicketService.getById(id));
    }

    // Chỉ lấy các dòng hàng của phiếu (sản phẩm, lô, số lượng, đơn giá, thành tiền)
    @GetMapping("/{id}/details")
    public ResponseEntity<List<ImportTicketDetailResponse>> getDetails(@PathVariable Long id) {
        return ResponseEntity.ok(importTicketService.getDetails(id));
    }

    // Dữ liệu để in phiếu nhập: nhà cung cấp, người lập, chi nhánh, từng dòng hàng, tổng số lượng, tổng tiền
    @GetMapping("/{id}/print")
    public ResponseEntity<ImportTicketResponse> getPrintData(@PathVariable Long id) {
        return ResponseEntity.ok(importTicketService.getById(id));
    }
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ImportTicketResponse> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(importTicketService.cancel(id));
    }
}