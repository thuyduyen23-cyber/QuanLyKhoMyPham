package Group5.WarehouseManagement.Service.Implement;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.ImportTicketDetailRequest;
import Group5.WarehouseManagement.DTO.Request.ImportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ImportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ImportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.ImportTicket;
import Group5.WarehouseManagement.Entity.ImportTicket.ImportStatus;
import Group5.WarehouseManagement.Entity.ImportTicketDetail;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.Supplier;
import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.ImportTicketMapper;
import Group5.WarehouseManagement.Repository.BatchRepository;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.ImportTicketDetailRepository;
import Group5.WarehouseManagement.Repository.ImportTicketRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.SupplierRepository;
import Group5.WarehouseManagement.Repository.UserRepository;
import Group5.WarehouseManagement.Service.BatchCodeGenerator;
import Group5.WarehouseManagement.Service.ImportTicketService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IImportTicketService implements ImportTicketService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("receiptId", "receiptDate", "totalAmount", "status");
    private static final int MAX_PAGE_SIZE = 100;
    private static final LocalDate MIN_DATE = LocalDate.of(2000, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(2999, 12, 31);

    private final ImportTicketRepository importTicketRepository;
    private final ImportTicketDetailRepository importTicketDetailRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final BatchRepository batchRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final ImportTicketMapper importTicketMapper;
    private final BatchCodeGenerator batchCodeGenerator;

    @Override
    @Transactional
    public ImportTicketResponse create(ImportTicketRequest request, String username) {
        User employee = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản '" + username + "'"));
        Branch branch = employee.getBranch();
        if (branch == null) {
            branch = branchRepository.findByIsActiveTrueOrderByBranchNameAsc().stream()
                    .findFirst()
                    .orElseThrow(() -> new BadRequestException("Hệ thống chưa có điểm kho nào đang hoạt động để lập phiếu nhập"));
        }
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy nhà cung cấp với id = " + request.getSupplierId()));

        Set<Long> productIds = request.getDetails().stream()
                .map(ImportTicketDetailRequest::getProductId)
                .collect(Collectors.toSet());
        Map<Long, Product> products = lockProducts(productIds);

        rejectDuplicateLines(request.getDetails(), products);

        ImportTicket ticket = importTicketMapper.toEntity(request, supplier, employee, branch);

        BigDecimal total = BigDecimal.ZERO.setScale(2);
        for (ImportTicketDetailRequest line : request.getDetails()) {
            Product baseProduct = products.get(line.getProductId());
            if (!"ACTIVE".equalsIgnoreCase(baseProduct.getStatus())) {
                throw new BadRequestException(
                        "Sản phẩm '" + baseProduct.getProductName() + "' đã ngừng kinh doanh, không thể nhập kho");
            }

            BigDecimal incomingPrice = line.getUnitPrice().setScale(2, RoundingMode.HALF_UP);
            if (incomingPrice.compareTo(new BigDecimal("10000000")) > 0) {
                throw new BadRequestException(
                        "Sản phẩm '" + baseProduct.getProductName() + "': Đơn giá 1 sản phẩm chỉ được giới hạn tối đa 10.000.000 đ (10 triệu đồng)!");
            }
            Product targetProduct = resolveProductByImportPrice(baseProduct, incomingPrice);

            Batch batch = resolveBatch(targetProduct, line);
            batch.setQuantity(safeAdd(batch.getQuantity(), line.getQuantity(),
                    "Lô '" + batch.getBatchCode() + "'"));

            ImportTicketDetail detail = importTicketMapper.toDetailEntity(line, targetProduct, batch);
            detail.setUnitPrice(incomingPrice);
            ticket.addDetail(detail);
            total = total.add(detail.getSubtotal());

            targetProduct.setStockQuantity(safeAdd(targetProduct.getStockQuantity(), line.getQuantity(),
                    "Tồn kho sản phẩm '" + targetProduct.getProductName() + "'"));
            targetProduct.setImportPrice(incomingPrice);
            productRepository.save(targetProduct);
        }
        ticket.setTotalAmount(total);

        ImportTicket saved = importTicketRepository.save(ticket);
        return importTicketMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public ImportTicketResponse cancel(Long id) {
        ImportTicket header = importTicketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu nhập với id = " + id));
        if (header.getStatus() != ImportStatus.COMPLETED) {
            throw new BadRequestException("Chỉ hủy được phiếu đang ở trạng thái COMPLETED");
        }

        lockProducts(importTicketDetailRepository.findProductIdsByTicketId(id));

        ImportTicket ticket = importTicketRepository.findWithDetailsByReceiptId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu nhập với id = " + id));

        for (ImportTicketDetail d : ticket.getDetails()) {
            int qty = d.getQuantity();

            Product product = d.getProduct();
            int stock = product.getStockQuantity() == null ? 0 : product.getStockQuantity();
            if (stock < qty) {
                throw new BadRequestException("Không thể hủy phiếu: tồn kho sản phẩm '" + product.getProductName()
                        + "' hiện chỉ còn " + stock + ", nhỏ hơn số lượng đã nhập " + qty
                        + " (hàng đã được xuất hoặc điều chỉnh)");
            }
            product.setStockQuantity(stock - qty);

            Batch batch = d.getBatch();
            if (batch != null) {
                int batchQty = batch.getQuantity() == null ? 0 : batch.getQuantity();
                if (batchQty < qty) {
                    throw new BadRequestException("Không thể hủy phiếu: lô '" + batch.getBatchCode()
                            + "' hiện chỉ còn " + batchQty + ", nhỏ hơn số lượng đã nhập " + qty);
                }
                batch.setQuantity(batchQty - qty);
            }
        }
        ticket.setStatus(ImportStatus.CANCELLED);
        return importTicketMapper.toResponse(ticket);
    }

    @Override
    @Transactional(readOnly = true)
    public ImportTicketResponse getById(Long id) {
        ImportTicket ticket = importTicketRepository.findWithDetailsByReceiptId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu nhập với id = " + id));
        return importTicketMapper.toResponse(ticket);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ImportTicketDetailResponse> getDetails(Long id) {
        if (!importTicketRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy phiếu nhập với id = " + id);
        }
        return importTicketDetailRepository.findByTicketId(id).stream()
                .map(importTicketMapper::toDetailResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ImportTicketResponse> search(String keyword, LocalDate from, LocalDate to,
            Long supplierId, Long branchId, String status,
            int page, int size, String sortBy, String direction) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BadRequestException("Ngày bắt đầu không được sau ngày kết thúc");
        }
        LocalDateTime fromTime = (from != null ? from : MIN_DATE).atStartOfDay();
        LocalDateTime toTime = (to != null ? to : MAX_DATE).plusDays(1).atStartOfDay();

        String kw = keyword == null ? "" : keyword.trim();
        if (kw.startsWith("#")) {
            kw = kw.substring(1);
        }

        Pageable pageable = buildPageable(page, size, sortBy, direction);
        Page<ImportTicket> result = importTicketRepository.search(fromTime, toTime, supplierId, branchId,
                parseStatus(status), kw, pageable);
        return PageResponse.from(result.map(importTicketMapper::toSummary));
    }

    private void rejectDuplicateLines(List<ImportTicketDetailRequest> lines, Map<Long, Product> products) {
        Set<String> seen = new HashSet<>();
        for (ImportTicketDetailRequest line : lines) {
            Product product = products.get(line.getProductId());
            String code = (line.getBatchCode() != null && !line.getBatchCode().isBlank())
                    ? line.getBatchCode().trim().toUpperCase()
                    : batchCodeGenerator.generate(product, line.getManufactureDate(), line.getExpiryDate());
            if (!seen.add(code)) {
                throw new BadRequestException("Số lô '" + code + "' bị trùng lặp giữa các dòng trong cùng phiếu nhập! Mỗi dòng phải có số lô khác nhau.");
            }
            if (batchRepository.existsByBatchCodeIgnoreCase(code)) {
                throw new BadRequestException("Số lô '" + code + "' đã được sử dụng ở lần nhập kho trước! Số lô phải khác nhau mỗi lần nhập kho.");
            }
        }
    }

    private Map<Long, Product> lockProducts(Collection<Long> ids) {
        Map<Long, Product> map = new LinkedHashMap<>();
        for (Long productId : new TreeSet<>(ids)) {
            Product product = productRepository.findByIdForUpdate(productId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Không tìm thấy sản phẩm với id = " + productId));
            map.put(productId, product);
        }
        return map;
    }

    private int safeAdd(Integer current, int add, String what) {
        long sum = (current == null ? 0L : current.longValue()) + add;
        if (sum > Integer.MAX_VALUE) {
            throw new BadRequestException(what + " vượt quá giới hạn cho phép sau khi nhập");
        }
        return (int) sum;
    }

    private Batch resolveBatch(Product product, ImportTicketDetailRequest line) {
        String code = (line.getBatchCode() != null && !line.getBatchCode().isBlank())
                ? line.getBatchCode().trim().toUpperCase()
                : batchCodeGenerator.generate(product, line.getManufactureDate(), line.getExpiryDate());
        LocalDate manufacture = line.getManufactureDate();
        LocalDate expiry = line.getExpiryDate();

        if (manufacture == null) {
            throw new BadRequestException("Lô '" + code + "': Vui lòng nhập ngày sản xuất trước khi nhập hạn sử dụng");
        }
        if (manufacture.isAfter(LocalDate.now())) {
            throw new BadRequestException("Lô '" + code + "': Ngày sản xuất không được lớn hơn ngày hiện tại!");
        }
        if (manufacture.isBefore(LocalDate.now().minusYears(1))) {
            throw new BadRequestException("Lô '" + code + "': Chỉ cho phép nhập sản phẩm có ngày sản xuất trong vòng 1 năm gần đây (Từ "
                    + LocalDate.now().minusYears(1) + " đến " + LocalDate.now() + ")!");
        }
        if (expiry == null) {
            throw new BadRequestException("Lô '" + code + "': Vui lòng nhập đầy đủ hạn sử dụng!");
        }
        if (expiry.isBefore(manufacture.plusYears(3))) {
            throw new BadRequestException("Lô '" + code + "': Hạn sử dụng phải tối thiểu 3 năm kể từ ngày sản xuất (Từ "
                    + manufacture.plusYears(3) + " trở đi)!");
        }
        if (!expiry.isAfter(LocalDate.now())) {
            throw new BadRequestException("Lô '" + code + "' đã hết hạn hoặc hết hạn hôm nay, không thể nhập kho");
        }

        if (batchRepository.existsByBatchCodeIgnoreCase(code)) {
            throw new BadRequestException("Số lô '" + code + "' đã tồn tại từ lần nhập kho trước! Số lô phải khác nhau mỗi lần nhập kho.");
        }

        return batchRepository.save(Batch.builder()
                .product(product)
                .batchCode(code)
                .manufactureDate(manufacture)
                .expiryDate(expiry)
                .quantity(0)
                .build());
    }

    private Product resolveProductByImportPrice(Product baseProduct, BigDecimal incomingPrice) {
        BigDecimal existingPrice = baseProduct.getImportPrice();
        boolean hasExistingPrice = existingPrice != null && existingPrice.compareTo(BigDecimal.ZERO) > 0;
        boolean hasStockOrBatches = (baseProduct.getStockQuantity() != null && baseProduct.getStockQuantity() > 0)
                || !batchRepository.findByProduct(baseProduct).isEmpty();

        if (!hasExistingPrice || !hasStockOrBatches || existingPrice.compareTo(incomingPrice) == 0) {
            return baseProduct;
        }

        // Tìm xem đã có dòng sản phẩm tách riêng nào cùng tên và cùng mức giá vốn mới này chưa
        for (Product p : productRepository.findAll()) {
            if (p.getProductName() != null
                    && p.getProductName().trim().equalsIgnoreCase(baseProduct.getProductName().trim())
                    && p.getImportPrice() != null
                    && p.getImportPrice().compareTo(incomingPrice) == 0) {
                return p;
            }
        }

        // Nếu chưa có, tách riêng thành 1 dòng sản phẩm mới với giá vốn mới, giữ nguyên dòng sản phẩm và lô cũ với giá cũ
        String baseSku = (baseProduct.getSku() != null ? baseProduct.getSku() : "SKU-SP").replaceAll("(?i)-G\\d+$", "");
        int seq = 2;
        String newSku = baseSku + "-G" + seq;
        while (productRepository.existsBySku(newSku)) {
            seq++;
            newSku = baseSku + "-G" + seq;
        }

        Product splitProduct = Product.builder()
                .sku(newSku)
                .productName(baseProduct.getProductName())
                .brand(baseProduct.getBrand())
                .category(baseProduct.getCategory())
                .unit(baseProduct.getUnit())
                .importPrice(incomingPrice)
                .sellingPrice(baseProduct.getSellingPrice() != null ? baseProduct.getSellingPrice() : BigDecimal.ZERO)
                .minStock(baseProduct.getMinStock() != null ? baseProduct.getMinStock() : 10)
                .maxStock(baseProduct.getMaxStock() != null ? baseProduct.getMaxStock() : 500)
                .status("ACTIVE")
                .stockQuantity(0)
                .build();

        return productRepository.save(splitProduct);
    }

    private ImportStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        try {
            return ImportStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Trạng thái không hợp lệ. Chỉ hỗ trợ: COMPLETED, CANCELLED");
        }
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Không hỗ trợ sắp xếp theo '" + sortBy + "'. Chỉ hỗ trợ: " + SORTABLE_FIELDS);
        }
        Sort.Direction dir = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        return PageRequest.of(safePage, safeSize, Sort.by(dir, sortBy));
    }
}
