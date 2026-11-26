package Group5.WarehouseManagement.Service;

import java.time.LocalDate;
import java.util.List;

import Group5.WarehouseManagement.DTO.Request.ImportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ImportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ImportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;

public interface ImportTicketService {

    ImportTicketResponse create(ImportTicketRequest request, String username);

    ImportTicketResponse cancel(Long id);

    ImportTicketResponse getById(Long id);

    List<ImportTicketDetailResponse> getDetails(Long id);

    PageResponse<ImportTicketResponse> search(String keyword, LocalDate from, LocalDate to,
            Long supplierId, Long branchId, String status,
            int page, int size, String sortBy, String direction);
}
