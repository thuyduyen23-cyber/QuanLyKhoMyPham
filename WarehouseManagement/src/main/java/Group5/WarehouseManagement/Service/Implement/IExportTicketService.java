package Group5.WarehouseManagement.Service.Implement;

import java.time.LocalDate;
import java.util.List;

import Group5.WarehouseManagement.DTO.Request.ExportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ExportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ExportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;

public interface IExportTicketService {

    ExportTicketResponse create(ExportTicketRequest request, String username);
    PageResponse<ExportTicketResponse> search(LocalDate from, LocalDate to, Long branchId, String status, String exportType,
                                              int page, int size, String sortBy, String direction);
    ExportTicketResponse getById(Long id);
    List<ExportTicketDetailResponse> getDetails(Long id);
}
