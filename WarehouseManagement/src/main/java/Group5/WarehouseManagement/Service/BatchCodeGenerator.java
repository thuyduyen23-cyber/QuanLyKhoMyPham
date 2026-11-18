package Group5.WarehouseManagement.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import org.springframework.stereotype.Component;

import Group5.WarehouseManagement.Entity.Product;

/**
 * Sinh mã lô theo quy tắc: LOT-{SKU}-{NSX yyMMdd}-{HSD yyMMdd}
 * Ví dụ: LOT-SRM001-250301-270301.
 * - Không có SKU (hoặc SKU quá dài) thì dùng "P" + id sản phẩm.
 * - Không có ngày sản xuất thì ghi 000000.
 * Cùng sản phẩm + cùng NSX + cùng HSD luôn ra cùng một mã, nên cùng một lô.
 * Độ dài tối đa 48 ký tự, vừa với cột batch_code (50).
 */
@Component
public class BatchCodeGenerator {

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyMMdd");
    private static final int MAX_SKU_LENGTH = 30;

    public String generate(Product product, LocalDate manufactureDate, LocalDate expiryDate) {
        String prefix = skuPart(product);
        String mfg = manufactureDate != null ? manufactureDate.format(FMT) : "000000";
        String exp = expiryDate.format(FMT);
        return "LOT-" + prefix + "-" + mfg + "-" + exp;
    }

    private String skuPart(Product product) {
        String sku = product.getSku();
        if (sku != null) {
            String cleaned = sku.trim().toUpperCase().replaceAll("[^A-Z0-9]", "");
            if (!cleaned.isEmpty() && cleaned.length() <= MAX_SKU_LENGTH) {
                return cleaned;
            }
        }
        return "P" + product.getProductId();
    }
}