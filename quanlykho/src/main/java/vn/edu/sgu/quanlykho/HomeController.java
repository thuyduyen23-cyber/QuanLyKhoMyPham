
package vn.edu.sgu.quanlykho;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "He thong quan ly kho my pham dang hoat dong!";
    }
}