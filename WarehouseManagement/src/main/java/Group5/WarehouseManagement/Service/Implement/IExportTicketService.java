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
        LocalDate expiringSoonCutoff = today.plusDays(90);
        boolean isDisposal = "DISPOSAL".equalsIgnoreCase(exportType);

        for (ExportTicketDetailRequest line : request.getDetails()) {
            Product product = productRepository.findById(line.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm id = " + line.getProductId()));

            int currentStock = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
            if (currentStock < line.getQuantity()) {
                throw new BadRequestException("Sản phẩm '" + product.getProductName() + "' (SKU: " + product.getSku()
                        + ") không đủ tồn kho để xuất. Tồn hiện tại: " + currentStock + ", yêu cầu: " + line.getQuantity());
            }

            if (line.getBatchId() != null || (line.getBatchCode() != null && !line.getBatchCode().isBlank())) {
                Batch selectedBatch = null;
                if (line.getBatchId() != null) {
                    selectedBatch = batchRepository.findById(line.getBatchId()).orElse(null);
                }
                if (selectedBatch == null && line.getBatchCode() != null && !line.getBatchCode().isBlank()) {
                    selectedBatch = batchRepository.findByProductOrderByExpiryDateAsc(product).stream()
                            .filter(b -> b.getBatchCode() != null && b.getBatchCode().equalsIgnoreCase(line.getBatchCode().trim()))
                            .findFirst()
                            .orElse(null);
                }
                if (selectedBatch != null) {
                    boolean isDisposalOnlyBatch = selectedBatch.getExpiryDate() != null
                            && !selectedBatch.getExpiryDate().isAfter(expiringSoonCutoff);

                    if (!isDisposal && isDisposalOnlyBatch) {
                        throw new BadRequestException("Lô '" + selectedBatch.getBatchCode() + "' của sản phẩm '"
                                + product.getProductName() + "' (HSD: " + selectedBatch.getExpiryDate()
                                + ") đang cận date hoặc đã hết hạn. Hàng cận date không cho phép xuất kho, chỉ được phép chọn Xuất hủy lô!");
                    }

                    if (isDisposal && !isDisposalOnlyBatch) {
                        throw new BadRequestException("Lô '" + selectedBatch.getBatchCode() + "' vẫn còn hạn dài an toàn ("
                                + selectedBatch.getExpiryDate() + "). Xuất hủy chỉ áp dụng cho các lô hàng cận date hoặc đã hết hạn!");
                    }
                }
            }

            List<Batch> productBatches = batchRepository.findByProductOrderByExpiryDateAsc(product).stream()
                    .filter(b -> b.getQuantity() != null && b.getQuantity() > 0)
                    .collect(Collectors.toList());

            List<Batch> availableBatches;
            if (isDisposal) {
                availableBatches = productBatches.stream()
                        .filter(b -> b.getExpiryDate() != null && !b.getExpiryDate().isAfter(expiringSoonCutoff))
                        .collect(Collectors.toList());
                if (availableBatches.isEmpty()) {
                    throw new BadRequestException("Sản phẩm '" + product.getProductName()
                            + "' hiện không có lô hàng nào cận date hoặc đã hết hạn sử dụng để xuất hủy!");
                }
            } else {
                availableBatches = productBatches.stream()
                        .filter(b -> b.getExpiryDate() == null || b.getExpiryDate().isAfter(expiringSoonCutoff))
                        .collect(Collectors.toList());

                if (availableBatches.isEmpty()) {
                    throw new BadRequestException("Sản phẩm '" + product.getProductName()
                            + "' hiện không có lô hàng nào còn hạn an toàn để xuất. Các lô cận date hoặc hết hạn không được xuất kho, chỉ được phép Xuất hủy lô!");
                }
            }

            int totalValidBatchQty = availableBatches.stream()
                    .mapToInt(b -> b.getQuantity() != null ? b.getQuantity() : 0)
                    .sum();
            if (line.getQuantity() > totalValidBatchQty) {
                throw new BadRequestException(isDisposal
                        ? "Sản phẩm '" + product.getProductName() + "' chỉ có " + totalValidBatchQty + " sản phẩm thuộc lô cận date / hết hạn để xuất hủy!"
                        : "Sản phẩm '" + product.getProductName() + "' chỉ có " + totalValidBatchQty + " sản phẩm thuộc các lô còn hạn an toàn. Các lô cận date hoặc hết hạn không được xuất kho, chỉ được phép Xuất hủy lô!");
            }

            int needed = line.getQuantity();
            BigDecimal exportPrice = product.getImportPrice() != null ? product.getImportPrice() : (line.getUnitPrice() != null ? line.getUnitPrice() : BigDecimal.ZERO);

            Batch matchedSpecificBatch = null;
            boolean hasSpecificBatchRequest = line.getBatchId() != null || (line.getBatchCode() != null && !line.getBatchCode().isBlank());
            if (hasSpecificBatchRequest) {
                matchedSpecificBatch = availableBatches.stream()
                        .filter(b -> (line.getBatchId() != null && b.getBatchId().equals(line.getBatchId()))
                                || (line.getBatchCode() != null && b.getBatchCode() != null && b.getBatchCode().equalsIgnoreCase(line.getBatchCode().trim())))
                        .findFirst()
                        .orElse(null);
                if (matchedSpecificBatch == null) {
                    throw new BadRequestException("Lô hàng đã chọn không còn đủ tồn kho khả dụng (hoặc đã được chọn hết ở dòng trên)!");
                }
            }

            if (matchedSpecificBatch != null) {
                Batch selectedBatch = matchedSpecificBatch;
                if (needed > (selectedBatch.getQuantity() != null ? selectedBatch.getQuantity() : 0)) {
                    throw new BadRequestException("Số lượng xuất (" + needed + ") vượt quá tồn kho còn lại của lô '" + selectedBatch.getBatchCode() + "' (" + selectedBatch.getQuantity() + ")!");
                }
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
            } else {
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
