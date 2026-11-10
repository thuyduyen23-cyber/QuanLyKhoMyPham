package Group5.WarehouseManagement.Controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import Group5.WarehouseManagement.DTO.Request.ExportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ExportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ExportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.Service.Implement.IExportTicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/export-tickets")
@RequiredArgsConstructor
public class ExportTicketController {

    private final IExportTicketService exportTicketService;

    @PostMapping
    public ResponseEntity<ExportTicketResponse> create(@Valid @RequestBody ExportTicketRequest request,
                                                       Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(exportTicketService.create(request, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<PageResponse<ExportTicketResponse>> search(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long branchId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String exportType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "receiptDate") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ResponseEntity.ok(exportTicketService.search(from, to, branchId, status, exportType, page, size, sortBy, direction));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExportTicketResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(exportTicketService.getById(id));
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<List<ExportTicketDetailResponse>> getDetails(@PathVariable Long id) {
        return ResponseEntity.ok(exportTicketService.getDetails(id));
    }

    @GetMapping("/{id}/print")
    public ResponseEntity<ExportTicketResponse> getPrintData(@PathVariable Long id) {
        return ResponseEntity.ok(exportTicketService.getById(id));
    }
}
