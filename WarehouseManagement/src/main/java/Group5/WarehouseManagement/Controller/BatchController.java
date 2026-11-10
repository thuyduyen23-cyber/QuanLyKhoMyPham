package Group5.WarehouseManagement.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import Group5.WarehouseManagement.DTO.Request.BatchRequest;
import Group5.WarehouseManagement.DTO.Response.BatchResponse;
import Group5.WarehouseManagement.Service.Implement.IBatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/batches")
@RequiredArgsConstructor
public class BatchController {

    private final IBatchService batchService;

    @GetMapping
    public ResponseEntity<List<BatchResponse>> getAll() {
        return ResponseEntity.ok(batchService.getAllBatches());
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<BatchResponse>> getByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(batchService.getBatchesByProduct(productId));
    }

    @GetMapping("/expiring-soon")
    public ResponseEntity<List<BatchResponse>> getExpiringSoon(@RequestParam(defaultValue = "60") int days) {
        return ResponseEntity.ok(batchService.getExpiringSoonBatches(days));
    }

    @GetMapping("/expired")
    public ResponseEntity<List<BatchResponse>> getExpired() {
        return ResponseEntity.ok(batchService.getExpiredBatches());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BatchResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(batchService.getById(id));
    }

    @PostMapping
    public ResponseEntity<BatchResponse> create(@Valid @RequestBody BatchRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(batchService.create(request));
    }
}
