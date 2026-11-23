package Group5.WarehouseManagement.Service.Implement;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.ExportTicketDetailRequest;
import Group5.WarehouseManagement.DTO.Request.ExportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ExportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ExportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.ExportTicket;
import Group5.WarehouseManagement.Entity.ExportTicketDetail;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.BatchRepository;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.ExportTicketDetailRepository;
import Group5.WarehouseManagement.Repository.ExportTicketRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.UserRepository;
import Group5.WarehouseManagement.Service.ExportTicketService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IExportTicketService implements ExportTicketService {

    private final ExportTicketRepository exportTicketRepository;
    private final ExportTicketDetailRepository exportTicketDetailRepository;
    private final ProductRepository productRepository;
    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final BranchRepository branchRepository;

    @Override
    @Transactional
    public ExportTicketResponse create(ExportTicketRequest request, String username) {
        User employee = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản '" + username + "'"));

        Branch branch = branchRepository.findById(request.getBranchId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi nhánh với id = " + request.getBranchId()));

        Branch targetBranch = null;
        String exportType = request.getExportType() != null ? request.getExportType().toUpperCase() : "TRANSFER";
        if (!"TRANSFER".equalsIgnoreCase(exportType) && !"DISPOSAL".equalsIgnoreCase(exportType) && !"RETURN_SUPPLIER".equalsIgnoreCase(exportType)) {
            throw new BadRequestException("Mục đích xuất không hợp lệ! Hệ thống quản lý kho chỉ hỗ trợ: TRANSFER (Xuất luân chuyển chi nhánh), DISPOSAL (Xuất hủy), RETURN_SUPPLIER (Xuất trả nhà cung cấp).");
        }

        if ("TRANSFER".equalsIgnoreCase(exportType)) {
            if (request.getTargetBranchId() == null) {
                throw new BadRequestException("Vui lòng chọn chi nhánh tiếp nhận hàng khi xuất luân chuyển nội bộ!");
            }
            if (request.getTargetBranchId().equals(request.getBranchId())) {
                throw new BadRequestException("Chi nhánh tiếp nhận phải khác với chi nhánh xuất hàng!");
            }
            targetBranch = branchRepository.findById(request.getTargetBranchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi nhánh đích với id = " + request.getTargetBranchId()));
        }

        ExportTicket ticket = ExportTicket.builder()
                .receiptDate(request.getReceiptDate() != null ? request.getReceiptDate() : LocalDateTime.now())
                .employee(employee)
                .branch(branch)
                .targetBranch(targetBranch)
                .exportType(exportType)
                .status("COMPLETED")
                .notes(request.getNotes())
                .details(new ArrayList<>())
                .build();

        LocalDate today = LocalDate.now();
        boolean isDisposal = "DISPOSAL".equalsIgnoreCase(exportType);

        for (ExportTicketDetailRequest line : request.getDetails()) {
            Product product = productRepository.findById(line.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm id = " + line.getProductId()));

            int currentStock = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
            if (currentStock < line.getQuantity()) {
                throw new BadRequestException("Sản phẩm '" + product.getProductName() + "' (SKU: " + product.getSku()
                        + ") không đủ tồn kho để xuất. Tồn hiện tại: " + currentStock + ", yêu cầu: " + line.getQuantity());
            }

            if (line.getBatchId() != null) {
                Batch selectedBatch = batchRepository.findById(line.getBatchId())
                        .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lô hàng với id = " + line.getBatchId()));

                boolean isExpired = selectedBatch.getExpiryDate() != null && selectedBatch.getExpiryDate().isBefore(today);

                if (!isDisposal && isExpired) {
                    throw new BadRequestException("Lô '" + selectedBatch.getBatchCode() + "' của sản phẩm '"
                            + product.getProductName() + "' đã hết hạn vào ngày " + selectedBatch.getExpiryDate()
                            + ". Nghiêm cấm xuất bán hàng đã hết hạn sử dụng!");
                }

                if (isDisposal && !isExpired && (request.getNotes() == null || !request.getNotes().toLowerCase().contains("hỏng"))) {
                    throw new BadRequestException("Lô '" + selectedBatch.getBatchCode() + "' vẫn còn hạn sử dụng ("
                            + selectedBatch.getExpiryDate() + "). Xuất hủy chỉ áp dụng cho các lô hàng đã hết hạn hoặc bị hỏng!");
                }
            }

            List<Batch> productBatches = batchRepository.findByProductOrderByExpiryDateAsc(product).stream()
                    .filter(b -> b.getQuantity() != null && b.getQuantity() > 0)
                    .collect(Collectors.toList());

            List<Batch> availableBatches;
            if (isDisposal) {
                availableBatches = productBatches.stream()
                        .filter(b -> b.getExpiryDate() != null && b.getExpiryDate().isBefore(today))
                        .collect(Collectors.toList());
                if (availableBatches.isEmpty()) {
                    availableBatches = productBatches;
                }
            } else {
                availableBatches = productBatches.stream()
                        .filter(b -> b.getExpiryDate() == null || !b.getExpiryDate().isBefore(today))
                        .collect(Collectors.toList());

                if (availableBatches.isEmpty() && !productBatches.isEmpty()) {
                    throw new BadRequestException("Sản phẩm '" + product.getProductName()
                            + "' hiện chỉ có các lô đã hết hạn sử dụng. Không thể xuất bán, vui lòng lập phiếu xuất hủy!");
                }
            }

            int needed = line.getQuantity();
            BigDecimal exportPrice = product.getImportPrice() != null ? product.getImportPrice() : (line.getUnitPrice() != null ? line.getUnitPrice() : BigDecimal.ZERO);

            if (line.getBatchId() != null) {
                Batch selectedBatch = batchRepository.findById(line.getBatchId()).orElse(null);
                if (selectedBatch != null) {
                    int take = Math.min(selectedBatch.getQuantity() != null ? selectedBatch.getQuantity() : 0, needed);
                    selectedBatch.setQuantity(Math.max(0, (selectedBatch.getQuantity() != null ? selectedBatch.getQuantity() : 0) - take));
                    batchRepository.save(selectedBatch);

                    ExportTicketDetail detail = ExportTicketDetail.builder()
                            .exportTicket(ticket)
                            .product(product)
                            .batch(selectedBatch)
                            .quantity(take)
                            .unitPrice(exportPrice)
                            .manufactureDate(selectedBatch.getManufactureDate())
                            .expiryDate(selectedBatch.getExpiryDate())
                            .build();

                    ticket.getDetails().add(detail);
                    needed -= take;
                }
            } else if (!availableBatches.isEmpty()) {
                for (Batch b : availableBatches) {
                    if (needed <= 0) break;
                    int take = Math.min(b.getQuantity(), needed);
                    b.setQuantity(b.getQuantity() - take);
                    batchRepository.save(b);

                    ExportTicketDetail detail = ExportTicketDetail.builder()
                            .exportTicket(ticket)
                            .product(product)
                            .batch(b)
                            .quantity(take)
                            .unitPrice(exportPrice)
                            .manufactureDate(b.getManufactureDate())
                            .expiryDate(b.getExpiryDate())
                            .build();

                    ticket.getDetails().add(detail);
                    needed -= take;
                }

                if (needed > 0) {
                    ExportTicketDetail detail = ExportTicketDetail.builder()
                            .exportTicket(ticket)
                            .product(product)
                            .batch(null)
                            .quantity(needed)
                            .unitPrice(exportPrice)
                            .manufactureDate(null)
                            .expiryDate(null)
                            .build();
                    ticket.getDetails().add(detail);
                }
            } else {
                Batch fallbackBatch = null;
                if (line.getBatchId() != null) {
                    fallbackBatch = batchRepository.findById(line.getBatchId()).orElse(null);
                }
                ExportTicketDetail detail = ExportTicketDetail.builder()
                        .exportTicket(ticket)
                        .product(product)
                        .batch(fallbackBatch)
                        .quantity(line.getQuantity())
                        .unitPrice(exportPrice)
                        .manufactureDate(fallbackBatch != null ? fallbackBatch.getManufactureDate() : null)
                        .expiryDate(fallbackBatch != null ? fallbackBatch.getExpiryDate() : null)
                        .build();
                ticket.getDetails().add(detail);
            }

            product.setStockQuantity(currentStock - line.getQuantity());
            productRepository.save(product);
        }

        ExportTicket saved = exportTicketRepository.save(ticket);
        return toResponse(saved);
    }

    @Override
    public PageResponse<ExportTicketResponse> search(LocalDate from, LocalDate to, Long branchId, String status, String exportType,
                                                     int page, int size, String sortBy, String direction) {
        LocalDateTime fromTime = from != null ? from.atStartOfDay() : null;
        LocalDateTime toTime = to != null ? to.atTime(23, 59, 59) : null;

        Sort sort = Sort.by("desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy != null && !sortBy.isBlank() ? sortBy : "receiptDate");
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size), sort);

        Page<ExportTicket> pageResult = exportTicketRepository.searchTickets(
                fromTime, toTime, branchId, status, exportType, pageable);

        List<ExportTicketResponse> content = pageResult.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return PageResponse.<ExportTicketResponse>builder()
                .content(content)
                .page(pageResult.getNumber())
                .size(pageResult.getSize())
                .totalElements(pageResult.getTotalElements())
                .totalPages(pageResult.getTotalPages())
                .last(pageResult.isLast())
                .build();
    }

    @Override
    public ExportTicketResponse getById(Long id) {
        ExportTicket ticket = exportTicketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu xuất với id = " + id));
        return toResponse(ticket);
    }

    @Override
    public List<ExportTicketDetailResponse> getDetails(Long id) {
        ExportTicket ticket = exportTicketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu xuất với id = " + id));
        return ticket.getDetails().stream().map(this::toDetailResponse).collect(Collectors.toList());
    }

    private ExportTicketResponse toResponse(ExportTicket ticket) {
        BigDecimal total = BigDecimal.ZERO;
        int totalQty = 0;
        List<ExportTicketDetailResponse> detailResponses = new ArrayList<>();

        if (ticket.getDetails() != null) {
            for (ExportTicketDetail d : ticket.getDetails()) {
                detailResponses.add(toDetailResponse(d));
                BigDecimal price = d.getUnitPrice() != null ? d.getUnitPrice() : BigDecimal.ZERO;
                int qty = d.getQuantity() != null ? d.getQuantity() : 0;
                total = total.add(price.multiply(BigDecimal.valueOf(qty)));
                totalQty += qty;
            }
        }

        return ExportTicketResponse.builder()
                .receiptId(ticket.getReceiptId())
                .receiptDate(ticket.getReceiptDate())
                .employeeId(ticket.getEmployee() != null ? ticket.getEmployee().getUserId() : null)
                .employeeName(ticket.getEmployee() != null ? ticket.getEmployee().getFullName() : null)
                .branchId(ticket.getBranch() != null ? ticket.getBranch().getBranchId() : null)
                .branchName(ticket.getBranch() != null ? ticket.getBranch().getBranchName() : null)
                .targetBranchId(ticket.getTargetBranch() != null ? ticket.getTargetBranch().getBranchId() : null)
                .targetBranchName(ticket.getTargetBranch() != null ? ticket.getTargetBranch().getBranchName() : null)
                .exportType(ticket.getExportType())
                .status(ticket.getStatus())
                .notes(ticket.getNotes())
                .totalAmount(total)
                .totalQuantity(totalQty)
                .details(detailResponses)
                .build();
    }

    private ExportTicketDetailResponse toDetailResponse(ExportTicketDetail d) {
        BigDecimal price = d.getUnitPrice() != null ? d.getUnitPrice() : BigDecimal.ZERO;
        int qty = d.getQuantity() != null ? d.getQuantity() : 0;
        BigDecimal subtotal = price.multiply(BigDecimal.valueOf(qty));

        LocalDate mfg = d.getManufactureDate();
        if (mfg == null && d.getBatch() != null) {
            mfg = d.getBatch().getManufactureDate();
        }

        LocalDate exp = d.getExpiryDate();
        if (exp == null && d.getBatch() != null) {
            exp = d.getBatch().getExpiryDate();
        }

        return ExportTicketDetailResponse.builder()
                .id(d.getId())
                .productId(d.getProduct() != null ? d.getProduct().getProductId() : null)
                .productName(d.getProduct() != null ? d.getProduct().getProductName() : null)
                .sku(d.getProduct() != null ? d.getProduct().getSku() : null)
                .unit(d.getProduct() != null ? d.getProduct().getUnit() : null)
                .batchId(d.getBatch() != null ? d.getBatch().getBatchId() : null)
                .batchCode(d.getBatch() != null ? d.getBatch().getBatchCode() : null)
                .manufactureDate(mfg)
                .expiryDate(exp)
                .quantity(d.getQuantity())
                .unitPrice(d.getUnitPrice())
                .subtotal(subtotal)
                .build();
    }
}
