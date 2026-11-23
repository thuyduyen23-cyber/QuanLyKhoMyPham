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
<<<<<<< HEAD
=======
import java.util.Optional;
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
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
<<<<<<< HEAD
=======
    // Mốc mặc định khi không lọc theo ngày (tránh truyền null vào câu truy vấn)
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
    private static final LocalDate MIN_DATE = LocalDate.of(2000, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(2999, 12, 31);

    private final ImportTicketRepository importTicketRepository;
    private final ImportTicketDetailRepository importTicketDetailRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final ImportTicketMapper importTicketMapper;
    private final BatchCodeGenerator batchCodeGenerator;

    // ======================= LẬP PHIẾU =======================

    @Override
    @Transactional
    public ImportTicketResponse create(ImportTicketRequest request, String username) {
        User employee = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản '" + username + "'"));
        Branch branch = employee.getBranch();
        if (branch == null) {
            throw new BadRequestException("Tài khoản chưa thuộc chi nhánh nào nên không thể lập phiếu nhập");
        }
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy nhà cung cấp với id = " + request.getSupplierId()));

<<<<<<< HEAD
=======
        // Khóa các sản phẩm theo thứ tự id tăng dần (tránh mất dữ liệu khi nhập cùng lúc và tránh deadlock)
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
        Set<Long> productIds = request.getDetails().stream()
                .map(ImportTicketDetailRequest::getProductId)
                .collect(Collectors.toSet());
        Map<Long, Product> products = lockProducts(productIds);

<<<<<<< HEAD
=======
        // Mã lô sinh từ SKU + NSX + HSD nên phải có sản phẩm rồi mới kiểm tra được dòng trùng
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
        rejectDuplicateLines(request.getDetails(), products);

        ImportTicket ticket = importTicketMapper.toEntity(request, supplier, employee, branch);

        BigDecimal total = BigDecimal.ZERO.setScale(2);
        for (ImportTicketDetailRequest line : request.getDetails()) {
            Product product = products.get(line.getProductId());
            if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
                throw new BadRequestException(
                        "Sản phẩm '" + product.getProductName() + "' đã ngừng kinh doanh, không thể nhập kho");
            }

            Batch batch = resolveBatch(product, line);
            batch.setQuantity(safeAdd(batch.getQuantity(), line.getQuantity(),
                    "Lô '" + batch.getBatchCode() + "'"));

            ImportTicketDetail detail = importTicketMapper.toDetailEntity(line, product, batch);
            detail.setUnitPrice(detail.getUnitPrice().setScale(2, RoundingMode.HALF_UP));
            ticket.addDetail(detail);
            total = total.add(detail.getSubtotal());

<<<<<<< HEAD
            product.setStockQuantity(safeAdd(product.getStockQuantity(), line.getQuantity(),
                    "Tồn kho sản phẩm '" + product.getProductName() + "'"));
=======
            // stockQuantity = stockQuantity + importQuantity
            product.setStockQuantity(safeAdd(product.getStockQuantity(), line.getQuantity(),
                    "Tồn kho sản phẩm '" + product.getProductName() + "'"));
            // Giá nhập gần nhất
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
            product.setImportPrice(detail.getUnitPrice());
        }
        ticket.setTotalAmount(total);

<<<<<<< HEAD
=======
        // Product và Batch là entity đang được quản lý nên được ghi cùng giao dịch với phiếu.
        // Có lỗi ở bất kỳ bước nào thì rollback toàn bộ.
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
        ImportTicket saved = importTicketRepository.save(ticket);
        return importTicketMapper.toResponse(saved);
    }

    // ======================= HỦY PHIẾU =======================

    @Override
    @Transactional
    public ImportTicketResponse cancel(Long id) {
        ImportTicket header = importTicketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu nhập với id = " + id));
        if (header.getStatus() != ImportStatus.COMPLETED) {
            throw new BadRequestException("Chỉ hủy được phiếu đang ở trạng thái COMPLETED");
        }

<<<<<<< HEAD
=======
        // Khóa sản phẩm TRƯỚC khi nạp chi tiết, để đọc được số tồn mới nhất
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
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

    // ======================= XEM / TÌM KIẾM =======================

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

    // ======================= HÀM PHỤ =======================

<<<<<<< HEAD
=======
    /**
     * Từ chối nếu 2 dòng cùng sản phẩm, cùng NSX và cùng HSD (tức cùng một lô).
     * Cùng một lô thì phải gộp số lượng vào một dòng.
     */
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
    private void rejectDuplicateLines(List<ImportTicketDetailRequest> lines, Map<Long, Product> products) {
        Set<String> seen = new HashSet<>();
        for (ImportTicketDetailRequest line : lines) {
            Product product = products.get(line.getProductId());
<<<<<<< HEAD
            String code = (line.getBatchCode() != null && !line.getBatchCode().isBlank())
                    ? line.getBatchCode().trim().toUpperCase()
                    : batchCodeGenerator.generate(product, line.getManufactureDate(), line.getExpiryDate());
            if (!seen.add(code)) {
                throw new BadRequestException("Số lô '" + code + "' bị trùng lặp giữa các dòng trong cùng phiếu nhập! Mỗi dòng phải có số lô khác nhau.");
            }
            if (batchRepository.existsByBatchCodeIgnoreCase(code)) {
                throw new BadRequestException("Số lô '" + code + "' đã được sử dụng ở lần nhập kho trước! Số lô phải khác nhau mỗi lần nhập kho.");
=======
            String code = batchCodeGenerator.generate(product, line.getManufactureDate(), line.getExpiryDate());
            if (!seen.add(product.getProductId() + "|" + code)) {
                throw new BadRequestException("Sản phẩm '" + product.getProductName()
                        + "' bị lặp cùng một lô (cùng ngày sản xuất và hạn dùng) trong phiếu. "
                        + "Hãy gộp số lượng vào một dòng");
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
            }
        }
    }

<<<<<<< HEAD
=======
    /** Khóa dòng (SELECT ... FOR UPDATE) theo thứ tự id tăng dần. */
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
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

<<<<<<< HEAD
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
        if (expiry == null) {
            throw new BadRequestException("Lô '" + code + "': Vui lòng nhập đầy đủ hạn sử dụng!");
        }
        if (expiry.isBefore(manufacture.plusYears(3))) {
            throw new BadRequestException("Lô '" + code + "': Hạn sử dụng phải tối thiểu 3 năm kể từ ngày sản xuất (Từ "
                    + manufacture.plusYears(3) + " trở đi)!");
=======
    /**
     * Mã lô được sinh theo quy tắc từ SKU + NSX + HSD; đã có lô đó thì dùng lại, chưa có thì tạo mới.
     * Hàm này chạy khi sản phẩm đã bị khóa dòng nên không lo hai phiếu cùng tạo một lô.
     */
    private Batch resolveBatch(Product product, ImportTicketDetailRequest line) {
        String code = batchCodeGenerator.generate(product, line.getManufactureDate(), line.getExpiryDate());
        LocalDate manufacture = line.getManufactureDate();
        LocalDate expiry = line.getExpiryDate();

        if (manufacture != null && !expiry.isAfter(manufacture)) {
            throw new BadRequestException("Lô '" + code + "': hạn dùng phải sau ngày sản xuất");
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
        }
        if (!expiry.isAfter(LocalDate.now())) {
            throw new BadRequestException("Lô '" + code + "' đã hết hạn hoặc hết hạn hôm nay, không thể nhập kho");
        }

<<<<<<< HEAD
        if (batchRepository.existsByBatchCodeIgnoreCase(code)) {
            throw new BadRequestException("Số lô '" + code + "' đã tồn tại từ lần nhập kho trước! Số lô phải khác nhau mỗi lần nhập kho.");
        }

=======
        Optional<Batch> existing = batchRepository.findByProductAndBatchCode(product, code);
        if (existing.isPresent()) {
            Batch batch = existing.get();
            if (conflicts(batch.getManufactureDate(), manufacture) || conflicts(batch.getExpiryDate(), expiry)) {
                throw new BadRequestException("Lô '" + code + "' của sản phẩm '" + product.getProductName()
                        + "' đã tồn tại với ngày sản xuất/hạn dùng khác (dữ liệu lô cũ). "
                        + "Hãy kiểm tra lại dữ liệu lô này");
            }
            if (batch.getManufactureDate() == null && manufacture != null) {
                batch.setManufactureDate(manufacture);
            }
            return batch;
        }
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
        return batchRepository.save(Batch.builder()
                .product(product)
                .batchCode(code)
                .manufactureDate(manufacture)
                .expiryDate(expiry)
                .quantity(0)
                .build());
    }

<<<<<<< HEAD
=======
    // Hai ngày được coi là mâu thuẫn khi cả hai đều có giá trị mà khác nhau
    private boolean conflicts(LocalDate existing, LocalDate incoming) {
        return existing != null && incoming != null && !existing.equals(incoming);
    }

>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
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
<<<<<<< HEAD
}
=======
}
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
