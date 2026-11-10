package Group5.WarehouseManagement.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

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
import Group5.WarehouseManagement.Service.Implement.IImportTicketService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ImportTicketService implements IImportTicketService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("receiptId", "receiptDate", "totalAmount", "status");
    private static final int MAX_PAGE_SIZE = 100;
    // Mốc mặc định khi không lọc theo ngày (tránh truyền null vào câu truy vấn)
    private static final LocalDate MIN_DATE = LocalDate.of(2000, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(2999, 12, 31);

    private final ImportTicketRepository importTicketRepository;
    private final ImportTicketDetailRepository importTicketDetailRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final ImportTicketMapper importTicketMapper;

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

        ImportTicket ticket = importTicketMapper.toEntity(request, supplier, employee, branch);

        BigDecimal total = BigDecimal.ZERO;
        for (ImportTicketDetailRequest line : request.getDetails()) {
            Product product = productRepository.findById(line.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Không tìm thấy sản phẩm với id = " + line.getProductId()));
            if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
                throw new BadRequestException(
                        "Sản phẩm '" + product.getProductName() + "' đã ngừng kinh doanh, không thể nhập kho");
            }

            Batch batch = resolveBatch(product, line);
            if (batch != null) {
                int currentBatchQty = batch.getQuantity() != null ? batch.getQuantity() : 0;
                batch.setQuantity(currentBatchQty + line.getQuantity());
                batch = batchRepository.save(batch);
            }

            if (product.getManufactureDate() == null && line.getManufactureDate() != null) {
                product.setManufactureDate(line.getManufactureDate());
            }
            if (line.getExpiryDate() != null) {
                if (product.getExpiryDate() == null || line.getExpiryDate().isBefore(product.getExpiryDate())) {
                    product.setExpiryDate(line.getExpiryDate());
                }
            }

            ImportTicketDetail detail = importTicketMapper.toDetailEntity(line, product, batch);
            ticket.addDetail(detail);
            total = total.add(detail.getSubtotal());

            // stockQuantity = stockQuantity + importQuantity
            int current = product.getStockQuantity() == null ? 0 : product.getStockQuantity();
            product.setStockQuantity(current + line.getQuantity());
            productRepository.save(product);
        }
        ticket.setTotalAmount(total);

        // Product là entity đang được quản lý nên tồn kho mới được ghi cùng giao dịch với phiếu.
        // Có lỗi ở bất kỳ bước nào thì rollback toàn bộ.
        ImportTicket saved = importTicketRepository.save(ticket);
        return importTicketMapper.toResponse(saved);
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
    public PageResponse<ImportTicketResponse> search(LocalDate from, LocalDate to, Long supplierId, String status,
            int page, int size, String sortBy, String direction) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BadRequestException("Ngày bắt đầu không được sau ngày kết thúc");
        }
        LocalDateTime fromTime = (from != null ? from : MIN_DATE).atStartOfDay();
        // 'to' tính hết ngày đó nên lấy mốc đầu ngày hôm sau (loại trừ)
        LocalDateTime toTime = (to != null ? to : MAX_DATE).plusDays(1).atStartOfDay();

        Pageable pageable = buildPageable(page, size, sortBy, direction);
        Page<ImportTicket> result = importTicketRepository.search(fromTime, toTime, supplierId,
                parseStatus(status), pageable);
        return PageResponse.from(result.map(importTicketMapper::toSummary));
    }

    /**
     * Tìm lô theo (sản phẩm, mã lô); chưa có thì tạo mới. Không nhập mã lô thì dòng hàng không gắn lô.
     */
    private Batch resolveBatch(Product product, ImportTicketDetailRequest line) {
        String code = line.getBatchCode() == null ? "" : line.getBatchCode().trim();
        LocalDate manufacture = line.getManufactureDate();
        LocalDate expiry = line.getExpiryDate();

        if (code.isEmpty()) {
            if (manufacture != null || expiry != null) {
                throw new BadRequestException("Sản phẩm '" + product.getProductName()
                        + "' có ngày sản xuất/hạn dùng thì phải nhập mã lô");
            }
            return null;
        }
        if (manufacture != null && expiry != null && !expiry.isAfter(manufacture)) {
            throw new BadRequestException("Lô '" + code + "': hạn dùng phải sau ngày sản xuất");
        }
        if (expiry != null && expiry.isBefore(LocalDate.now())) {
            throw new BadRequestException("Lô '" + code + "' đã hết hạn, không thể nhập kho");
        }

        Optional<Batch> existing = batchRepository.findByProductAndBatchCode(product, code);
        if (existing.isPresent()) {
            Batch batch = existing.get();
            if (conflicts(batch.getManufactureDate(), manufacture) || conflicts(batch.getExpiryDate(), expiry)) {
                throw new BadRequestException("Lô '" + code + "' của sản phẩm '" + product.getProductName()
                        + "' đã tồn tại với ngày sản xuất/hạn dùng khác");
            }
            if (batch.getManufactureDate() == null && manufacture != null) {
                batch.setManufactureDate(manufacture);
            }
            if (batch.getExpiryDate() == null && expiry != null) {
                batch.setExpiryDate(expiry);
            }
            return batch;
        }
        return batchRepository.save(Batch.builder()
                .product(product)
                .batchCode(code)
                .manufactureDate(manufacture)
                .expiryDate(expiry)
                .build());
    }

    // Hai ngày được coi là mâu thuẫn khi cả hai đều có giá trị mà khác nhau
    private boolean conflicts(LocalDate existing, LocalDate incoming) {
        return existing != null && incoming != null && !existing.equals(incoming);
    }

    private ImportStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        try {
            return ImportStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Trạng thái không hợp lệ. Chỉ hỗ trợ: PENDING, COMPLETED, CANCELLED");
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