package Group5.WarehouseManagement.Controller;

import java.util.List;
 
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
 
import Group5.WarehouseManagement.DTO.Request.StorageLocationRequest;
import Group5.WarehouseManagement.DTO.Response.StorageLocationResponse;
import Group5.WarehouseManagement.Service.Implement.IStorageLocationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
 
@RestController
@RequestMapping("/api/storage-locations")
@RequiredArgsConstructor
public class StorageLocationController {
    
    private final IStorageLocationService locationService;
 
    /** GET /api/storage-locations?branchId=1 */
    @GetMapping
    public ResponseEntity<List<StorageLocationResponse>> getAll(@RequestParam(required = false) Long branchId) {
        return ResponseEntity.ok(locationService.getAll(branchId));
    }
 
    @GetMapping("/{id}")
    public ResponseEntity<StorageLocationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(locationService.getById(id));
    }
 
    @PostMapping
    public ResponseEntity<StorageLocationResponse> create(@Valid @RequestBody StorageLocationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(locationService.create(request));
    }
 
    @PutMapping("/{id}")
    public ResponseEntity<StorageLocationResponse> update(@PathVariable Long id,
                                                          @Valid @RequestBody StorageLocationRequest request) {
        return ResponseEntity.ok(locationService.update(id, request));
    }
 
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        locationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
