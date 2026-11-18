package Group5.WarehouseManagement.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import Group5.WarehouseManagement.DTO.Response.DashboardStatsResponse;
import Group5.WarehouseManagement.DTO.Response.ExportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.ImportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Repository.BatchRepository;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ExportTicketRepository;
import Group5.WarehouseManagement.Repository.ImportTicketRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.Implement.IExportTicketService;
import Group5.WarehouseManagement.Service.Implement.IImportTicketService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BatchRepository batchRepository;
    private final ImportTicketRepository importTicketRepository;
    private final ExportTicketRepository exportTicketRepository;
    private final IImportTicketService importTicketService;
    private final IExportTicketService exportTicketService;

    public DashboardStatsResponse getDashboardStats() {
        long totalProducts = productRepository.count();
        Long totalStock = productRepository.sumTotalStockQuantity();
        BigDecimal totalValue = productRepository.sumTotalInventoryValue();
        long lowStock = productRepository.countLowStockProducts();

        LocalDate today = LocalDate.now();
        LocalDate in60Days = today.plusDays(60);
        long expiringSoon = batchRepository.countExpiringSoonBatches(today, in60Days);
        long expired = batchRepository.countExpiredBatches(today);

        LocalDate firstDayOfMonth = today.withDayOfMonth(1);
        long totalImportsMonth = importTicketRepository.countByReceiptDateBetween(firstDayOfMonth.atStartOfDay(), LocalDateTime.now());
        long totalExportsMonth = exportTicketRepository.countByReceiptDateBetween(firstDayOfMonth.atStartOfDay(), LocalDateTime.now());

        Map<String, Long> categoryDistribution = new HashMap<>();
        List<Category> categories = categoryRepository.findAll();
        for (Category c : categories) {
            long count = productRepository.findByCategoryCategoryId(c.getCategoryId()).size();
            categoryDistribution.put(c.getCategoryName(), count);
        }

        PageResponse<ImportTicketResponse> recentImportsPage = importTicketService.search(
        null,   // keyword
        null,   // from
        null,   // to
        null,   // supplierId
        null,   // branchId
        null,   // status
        0, 5, "receiptDate", "desc");
        PageResponse<ExportTicketResponse> recentExportsPage = exportTicketService.search(
                null, null, null, null, null, 0, 5, "receiptDate", "desc");

        return DashboardStatsResponse.builder()
                .totalProducts(totalProducts)
                .totalStockQuantity(totalStock != null ? totalStock : 0L)
                .totalInventoryValue(totalValue != null ? totalValue : BigDecimal.ZERO)
                .lowStockCount(lowStock)
                .expiringSoonCount(expiringSoon)
                .expiredCount(expired)
                .totalImportTicketsThisMonth(totalImportsMonth)
                .totalExportTicketsThisMonth(totalExportsMonth)
                .categoryDistribution(categoryDistribution)
                .recentImports(recentImportsPage.getContent())
                .recentExports(recentExportsPage.getContent())
                .build();
    }
}
