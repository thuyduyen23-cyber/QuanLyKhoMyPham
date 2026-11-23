package Group5.WarehouseManagement.Service.Implement;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.BatchRequest;
import Group5.WarehouseManagement.DTO.Response.BatchResponse;
import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.BatchRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.BatchCodeGenerator;
import Group5.WarehouseManagement.Service.BatchService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IBatchService implements BatchService {
<<<<<<< HEAD

    private final BatchRepository batchRepository;
    private final ProductRepository productRepository;
    private final BatchCodeGenerator batchCodeGenerator;

=======
    private final BatchRepository batchRepository;
    private final ProductRepository productRepository;
    private final BatchCodeGenerator batchCodeGenerator;

>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
    @Override
    public List<BatchResponse> getAllBatches() {
        return batchRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<BatchResponse> getBatchesByProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm id = " + productId));
        return batchRepository.findByProductOrderByExpiryDateAsc(product).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<BatchResponse> getExpiringSoonBatches(int withinDays) {
        LocalDate today = LocalDate.now();
        LocalDate target = today.plusDays(withinDays);
        return batchRepository.findExpiringSoonBatches(today, target).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<BatchResponse> getExpiredBatches() {
        LocalDate today = LocalDate.now();
        return batchRepository.findExpiredBatches(today).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BatchResponse create(BatchRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm id = " + request.getProductId()));

        LocalDate manufacture = request.getManufactureDate();
        LocalDate expiry = request.getExpiryDate();
        if (manufacture != null && !expiry.isAfter(manufacture)) {
            throw new BadRequestException("Hạn dùng phải sau ngày sản xuất");
        }

        // Mã lô tự sinh từ SKU + NSX + HSD; cùng sản phẩm, cùng NSX, cùng HSD thì là cùng một lô
        String code = batchCodeGenerator.generate(product, manufacture, expiry);
        if (batchRepository.existsByProductAndBatchCode(product, code)) {
            throw new DuplicateResourceException(
                    "Lô '" + code + "' đã tồn tại (cùng sản phẩm, ngày sản xuất và hạn dùng)");
        }

        Batch batch = Batch.builder()
                .product(product)
                .batchCode(code)
                .manufactureDate(manufacture)
                .expiryDate(expiry)
                .build();

        return toResponse(batchRepository.save(batch));
    }

    @Override
    public BatchResponse getById(Long id) {
        Batch batch = batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lô hàng id = " + id));
        return toResponse(batch);
    }

    private BatchResponse toResponse(Batch b) {
        LocalDate today = LocalDate.now();
        Long days = b.getExpiryDate() != null ? ChronoUnit.DAYS.between(today, b.getExpiryDate()) : null;
        String status = "VALID";
        if (days != null) {
            if (days < 0) {
                status = "EXPIRED";
            } else if (days <= 60) {
                status = "EXPIRING_SOON";
            }
        }

        return BatchResponse.builder()
                .batchId(b.getBatchId())
                .productId(b.getProduct() != null ? b.getProduct().getProductId() : null)
                .productName(b.getProduct() != null ? b.getProduct().getProductName() : null)
                .sku(b.getProduct() != null ? b.getProduct().getSku() : null)
                .batchCode(b.getBatchCode())
                .manufactureDate(b.getManufactureDate())
                .expiryDate(b.getExpiryDate())
                .daysUntilExpiry(days)
                .expiryStatus(status)
                .build();
    }
}
