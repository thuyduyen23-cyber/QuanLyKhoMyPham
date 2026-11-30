import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  BarChart3,
  Download,
  Eye,
  Printer,
  ArrowDownToLine,
  ArrowUpFromLine,
  Calendar,
  Building2,
  Search,
  DollarSign,
  PackageCheck,
  FileText,
  Filter,
  Activity
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';

export default function ReportsView({ onSelectTicketForPrint }) {
  const [importTickets, setImportTickets] = useState([]);
  const [exportTickets, setExportTickets] = useState([]);
  const [branches, setBranches] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState('ALL'); // ALL, 1..12
  const [selectedYear, setSelectedYear] = useState(String(currentYear)); // ALL, 2024..2027
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [ticketTypeTab, setTicketTypeTab] = useState('ALL'); // ALL, IMPORT, EXPORT
  const [searchQuery, setSearchQuery] = useState('');

  // Modal xem chi tiết phiếu nhập / phiếu xuất
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedTicketKind, setSelectedTicketKind] = useState('IMPORT'); // IMPORT | EXPORT
  const [chartMetric, setChartMetric] = useState('amount'); // 'amount' (VNĐ) | 'quantity' (Số lượng)
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [impRes, expRes, brRes, supRes] = await Promise.all([
        warehouseService.getImportTickets(),
        warehouseService.getExportTickets(),
        warehouseService.getBranches(),
        warehouseService.getSuppliers()
      ]);
      setImportTickets(impRes.tickets || []);
      setExportTickets(expRes.tickets || []);
      setBranches(brRes.branches || []);
      setSuppliers(supRes.suppliers || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  const getExportTypeLabel = (type) => {
    if (type === 'TRANSFER') return 'Luân chuyển chi nhánh';
    if (type === 'DISPOSAL') return 'Xuất hủy lô (Cận date / Quá hạn)';
    if (type === 'RETURN_SUPPLIER') return 'Xuất trả NCC (Hàng hỏng)';
    return 'Xuất kho';
  };

  // Lọc phiếu nhập trong kỳ
  const filteredImports = importTickets.filter((t) => {
    const d = new Date(t.receiptDate);
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    const matchMonth = selectedMonth === 'ALL' || m === Number(selectedMonth);
    const matchYear = selectedYear === 'ALL' || y === Number(selectedYear);
    const matchBranch = selectedBranch === 'ALL' || String(t.branchId) === String(selectedBranch);
    const q = searchQuery.toLowerCase().trim();
    const matchQ =
      !q ||
      String(t.receiptId).includes(q) ||
      t.supplierName?.toLowerCase().includes(q) ||
      t.branchName?.toLowerCase().includes(q) ||
      t.employeeName?.toLowerCase().includes(q) ||
      t.notes?.toLowerCase().includes(q) ||
      (t.details || []).some(line => line.productName?.toLowerCase().includes(q) || line.batchCode?.toLowerCase().includes(q));
    return matchMonth && matchYear && matchBranch && matchQ;
  });

  // Lọc phiếu xuất trong kỳ
  const filteredExports = exportTickets.filter((t) => {
    const d = new Date(t.receiptDate);
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    const matchMonth = selectedMonth === 'ALL' || m === Number(selectedMonth);
    const matchYear = selectedYear === 'ALL' || y === Number(selectedYear);
    const matchBranch = selectedBranch === 'ALL' || String(t.branchId) === String(selectedBranch);
    const q = searchQuery.toLowerCase().trim();
    const matchQ =
      !q ||
      String(t.receiptId).includes(q) ||
      t.branchName?.toLowerCase().includes(q) ||
      t.targetBranchName?.toLowerCase().includes(q) ||
      t.employeeName?.toLowerCase().includes(q) ||
      t.notes?.toLowerCase().includes(q) ||
      (t.details || []).some(line => line.productName?.toLowerCase().includes(q) || line.batchCode?.toLowerCase().includes(q));
    return matchMonth && matchYear && matchBranch && matchQ;
  });

  // Tính toán tổng tiền & tổng số lượng nhập - xuất trong kỳ
  const totalImportAmount = filteredImports.reduce((sum, t) => sum + (Number(t.totalAmount) || 0), 0);
  const totalImportQty = filteredImports.reduce((sum, t) => {
    return sum + ((t.details || []).reduce((s, d) => s + (Number(d.quantity) || 0), 0) || 0);
  }, 0);

  const totalExportAmount = filteredExports.reduce((sum, t) => sum + (Number(t.totalAmount) || 0), 0);
  const totalExportQty = filteredExports.reduce((sum, t) => {
    return sum + (Number(t.totalQuantity) || (t.details || []).reduce((s, d) => s + (Number(d.quantity) || 0), 0) || 0);
  }, 0);

  // Danh sách hợp nhất để hiển thị bảng chi tiết các phiếu đã tạo trong tháng/năm
  const combinedTickets = [
    ...filteredImports.map(t => ({
      ...t,
      kind: 'IMPORT',
      partnerOrTarget: t.supplierName || 'Nhà cung cấp',
      totalQty: (t.details || []).reduce((s, d) => s + (Number(d.quantity) || 0), 0)
    })),
    ...filteredExports.map(t => ({
      ...t,
      kind: 'EXPORT',
      partnerOrTarget:
        t.exportType === 'TRANSFER' && t.targetBranchName
          ? `Chuyển tới: ${t.targetBranchName}`
          : getExportTypeLabel(t.exportType),
      totalQty: Number(t.totalQuantity) || (t.details || []).reduce((s, d) => s + (Number(d.quantity) || 0), 0)
    }))
  ]
    .filter(item => ticketTypeTab === 'ALL' || item.kind === ticketTypeTab)
    .sort((a, b) => new Date(b.receiptDate) - new Date(a.receiptDate));

  // Thống kê theo từng tháng trong năm đang chọn
  const monthlySummary = Array.from({ length: 12 }, (_, idx) => {
    const m = idx + 1;
    const mImports = filteredImports.filter(t => new Date(t.receiptDate).getMonth() + 1 === m);
    const mExports = filteredExports.filter(t => new Date(t.receiptDate).getMonth() + 1 === m);
    const impVal = mImports.reduce((s, t) => s + (Number(t.totalAmount) || 0), 0);
    const expVal = mExports.reduce((s, t) => s + (Number(t.totalAmount) || 0), 0);
    return {
      month: m,
      importCount: mImports.length,
      importAmount: impVal,
      exportCount: mExports.length,
      exportAmount: expVal
    };
  }).filter(item => item.importCount > 0 || item.exportCount > 0);

  // --- DỮ LIỆU ĐỒ THỊ CẢ NĂM & TỪNG THÁNG (Dựa trên dữ liệu phiếu thực tế trong hệ thống) ---
  const nowDate = new Date();
  const activeYear = selectedYear === 'ALL' ? nowDate.getFullYear() : Number(selectedYear);

  const yearScopedImports = importTickets.filter(t => {
    if (!t.receiptDate) return false;
    const d = new Date(t.receiptDate);
    const matchY = selectedYear === 'ALL' || d.getFullYear() === activeYear;
    const matchB = selectedBranch === 'ALL' || String(t.branchId) === String(selectedBranch);
    return matchY && matchB;
  });

  const yearScopedExports = exportTickets.filter(t => {
    if (!t.receiptDate) return false;
    const d = new Date(t.receiptDate);
    const matchY = selectedYear === 'ALL' || d.getFullYear() === activeYear;
    const matchB = selectedBranch === 'ALL' || String(t.branchId) === String(selectedBranch);
    return matchY && matchB;
  });

  const monthlyChartData = Array.from({ length: 12 }, (_, i) => {
    const monthNum = i + 1;
    return {
      monthNum,
      monthName: `T${monthNum}`,
      fullMonthName: `Tháng ${monthNum}/${activeYear}`,
      importAmount: 0,
      importQty: 0,
      exportAmount: 0,
      exportQty: 0,
      importCount: 0,
      exportCount: 0
    };
  });

  yearScopedImports.forEach((t) => {
    const d = new Date(t.receiptDate);
    const m = d.getMonth();
    if (m >= 0 && m < 12) {
      monthlyChartData[m].importCount += 1;
      monthlyChartData[m].importAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || (t.details || []).reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      monthlyChartData[m].importQty += Number(qty);
    }
  });

  yearScopedExports.forEach((t) => {
    const d = new Date(t.receiptDate);
    const m = d.getMonth();
    if (m >= 0 && m < 12) {
      monthlyChartData[m].exportCount += 1;
      monthlyChartData[m].exportAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || (t.details || []).reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      monthlyChartData[m].exportQty += Number(qty);
    }
  });

  const maxMonthlyMetricVal = Math.max(
    ...monthlyChartData.map(m => chartMetric === 'amount' ? Math.max(m.importAmount, m.exportAmount) : Math.max(m.importQty, m.exportQty)),
    chartMetric === 'amount' ? 1000000 : 10
  );

  // Đồ thị 2: Chi tiết theo ngày trong tháng đang chọn (hoặc tháng hiện tại nếu đang chọn 'ALL')
  const activeMonthNum = selectedMonth === 'ALL' ? (nowDate.getMonth() + 1) : Number(selectedMonth);
  const daysInActiveMonth = new Date(activeYear, activeMonthNum, 0).getDate();

  const activeMonthDaysData = Array.from({ length: daysInActiveMonth }, (_, i) => {
    const dayNum = i + 1;
    const dd = String(dayNum).padStart(2, '0');
    const mm = String(activeMonthNum).padStart(2, '0');
    return {
      dayNum,
      dayLabel: `${dd}/${mm}`,
      fullDateLabel: `Ngày ${dd}/${mm}/${activeYear}`,
      importAmount: 0,
      importQty: 0,
      exportAmount: 0,
      exportQty: 0,
      importCount: 0,
      exportCount: 0
    };
  });

  yearScopedImports.forEach((t) => {
    const d = new Date(t.receiptDate);
    if ((d.getMonth() + 1) === activeMonthNum && d.getDate() <= daysInActiveMonth) {
      const idx = d.getDate() - 1;
      activeMonthDaysData[idx].importCount += 1;
      activeMonthDaysData[idx].importAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || (t.details || []).reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      activeMonthDaysData[idx].importQty += Number(qty);
    }
  });

  yearScopedExports.forEach((t) => {
    const d = new Date(t.receiptDate);
    if ((d.getMonth() + 1) === activeMonthNum && d.getDate() <= daysInActiveMonth) {
      const idx = d.getDate() - 1;
      activeMonthDaysData[idx].exportCount += 1;
      activeMonthDaysData[idx].exportAmount += Number(t.totalAmount) || 0;
      const qty = t.totalQuantity || (t.details || []).reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
      activeMonthDaysData[idx].exportQty += Number(qty);
    }
  });

  const maxDayMetricVal = Math.max(
    ...activeMonthDaysData.map(d => chartMetric === 'amount' ? Math.max(d.importAmount, d.exportAmount) : Math.max(d.importQty, d.exportQty)),
    chartMetric === 'amount' ? 1000000 : 10
  );

  const periodLabel = `${selectedMonth === 'ALL' ? 'Tất cả các tháng' : `Tháng ${selectedMonth}`} - ${selectedYear === 'ALL' ? 'Tất cả các năm' : `Năm ${selectedYear}`}`;

  // Xuất file Excel / CSV tổng hợp toàn bộ báo cáo & chi tiết từng dòng phiếu nhập xuất trong kỳ
  const handleExportSummaryCSV = () => {
    const periodSlug = `${selectedMonth === 'ALL' ? 'AllMonths' : `T${selectedMonth}`}_${selectedYear === 'ALL' ? 'AllYears' : selectedYear}`;
    // Đồng thời lưu bản ghi báo cáo thống kê vào bảng financial_reports trong CSDL (DBeaver)
    warehouseService.saveFinancialReport({
      reportMonth: selectedMonth === 'ALL' ? null : Number(selectedMonth),
      reportYear: selectedYear === 'ALL' ? new Date().getFullYear() : Number(selectedYear),
      totalImportTickets: filteredImports.length,
      totalImportQuantity: totalImportQty,
      totalImportAmount: totalImportAmount,
      totalExportTickets: filteredExports.length,
      totalExportQuantity: totalExportQty,
      totalExportAmount: totalExportAmount
    });
    const rows = [
      ['BÁO CÁO THỐNG KÊ NHẬP XUẤT KHO MỸ PHẨM'],
      ['Kỳ báo cáo:', periodLabel],
      ['Ngày xuất file:', new Date().toLocaleString('vi-VN')],
      [],
      ['I. TỔNG HỢP GIÁ TRỊ NHẬP - XUẤT TRONG KỲ'],
      ['Chỉ tiêu', 'Số lượng phiếu', 'Tổng số lượng SP (ĐVT)', 'Tổng giá trị (VNĐ)'],
      ['Tổng Nhập Kho', filteredImports.length, totalImportQty, totalImportAmount],
      ['Tổng Xuất Kho', filteredExports.length, totalExportQty, totalExportAmount],
      ['Tổng Giao Dịch Nhập & Xuất', filteredImports.length + filteredExports.length, totalImportQty + totalExportQty, totalImportAmount + totalExportAmount],
      [],
      ['II. DANH SÁCH CÁC PHIẾU NHẬP - XUẤT ĐÃ TẠO TRONG KỲ'],
      ['Mã Phiếu', 'Loại Phiếu', 'Thời Gian Lập', 'Điểm Kho', 'Đối Tác / Mục Đích / Kho Nhận', 'Người Lập Phiếu', 'Tổng SL', 'Tổng Tiền (VNĐ)', 'Ghi Chú']
    ];

    combinedTickets.forEach(t => {
      rows.push([
        `#${t.receiptId}`,
        t.kind === 'IMPORT' ? 'Phiếu Nhập Kho' : `Phiếu Xuất Kho (${getExportTypeLabel(t.exportType)})`,
        new Date(t.receiptDate).toLocaleString('vi-VN'),
        t.branchName || '',
        t.partnerOrTarget || '',
        t.employeeName || '',
        t.totalQty || 0,
        Number(t.totalAmount) || 0,
        t.notes || ''
      ]);
    });

    rows.push([]);
    rows.push(['III. CHI TIẾT TỪNG DÒNG SẢN PHẨM & LÔ HÀNG TRONG CÁC PHIẾU']);
    rows.push(['Mã Phiếu', 'Loại Phiếu', 'Ngày Lập', 'Sản Phẩm Mỹ Phẩm', 'Mã SKU', 'Số Lô', 'Ngày SX (MFG)', 'Hạn Dùng (EXP)', 'Số Lượng', 'Đơn Giá (VNĐ)', 'Thành Tiền (VNĐ)']);

    combinedTickets.forEach(t => {
      (t.details || []).forEach(d => {
        const sub = (Number(d.quantity) || 0) * (Number(d.unitPrice) || 0);
        rows.push([
          `#${t.receiptId}`,
          t.kind === 'IMPORT' ? 'NHẬP KHO' : 'XUẤT KHO',
          new Date(t.receiptDate).toLocaleString('vi-VN'),
          d.productName || '',
          d.sku || '',
          d.batchCode || '',
          d.manufactureDate || '',
          d.expiryDate || '',
          Number(d.quantity) || 0,
          Number(d.unitPrice) || 0,
          Number(d.subtotal) || sub
        ]);
      });
    });

    const csvContent =
      '\uFEFF' +
      rows
        .map(row =>
          row
            .map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`)
            .join(',')
        )
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BaoCao_NhapXuatKho_${periodSlug}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Xuất file chi tiết riêng của 1 phiếu nhập hoặc 1 phiếu xuất đang xem
  const handleDownloadSingleTicketCSV = (ticket, kind) => {
    if (!ticket) return;
    const isImp = kind === 'IMPORT';
    const rows = [
      [isImp ? `CHI TIẾT PHIẾU NHẬP KHO #${ticket.receiptId}` : `CHI TIẾT PHIẾU XUẤT KHO #${ticket.receiptId}`],
      ['Ngày lập phiếu:', new Date(ticket.receiptDate).toLocaleString('vi-VN')],
      ['Điểm kho:', ticket.branchName || ''],
      [isImp ? 'Nhà cung cấp:' : 'Mục đích / Kho nhận:', isImp ? (ticket.supplierName || '') : (ticket.targetBranchName || getExportTypeLabel(ticket.exportType))],
      ['Người lập phiếu:', ticket.employeeName || ''],
      ['Trạng thái:', ticket.status || 'COMPLETED'],
      ['Ghi chú:', ticket.notes || 'Không'],
      [],
      ['STT', 'Tên Sản Phẩm Mỹ Phẩm', 'Mã SKU', 'ĐVT', 'Số Lô', 'Ngày SX (MFG)', 'Hạn Dùng (EXP)', 'Số Lượng', 'Đơn Giá (VNĐ)', 'Thành Tiền (VNĐ)']
    ];

    (ticket.details || []).forEach((d, idx) => {
      const sub = Number(d.subtotal) || (Number(d.quantity) || 0) * (Number(d.unitPrice) || 0);
      rows.push([
        idx + 1,
        d.productName || '',
        d.sku || '',
        d.unit || 'Chai',
        d.batchCode || '',
        d.manufactureDate || '',
        d.expiryDate || '',
        Number(d.quantity) || 0,
        Number(d.unitPrice) || 0,
        sub
      ]);
    });

    rows.push([]);
    rows.push(['', '', '', '', '', '', '', 'TỔNG CỘNG:', '', Number(ticket.totalAmount) || 0]);

    const csvContent =
      '\uFEFF' +
      rows
        .map(row =>
          row
            .map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`)
            .join(',')
        )
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isImp ? 'PhieuNhap' : 'PhieuXuat'}_${ticket.receiptId}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#036666] tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#248277]" />
            <span>Báo Cáo & Thống Kê Nhập – Xuất Kho</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng hợp tổng tiền nhập xuất, tra cứu chi tiết các phiếu đã tạo theo tháng/năm và xuất dữ liệu lưu file
          </p>
        </div>

        <button
          onClick={handleExportSummaryCSV}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Lưu Báo Cáo Thành File (.CSV / Excel)</span>
        </button>
      </div>

      {/* Bộ lọc Kỳ Báo Cáo: Tháng / Năm / Điểm kho / Loại phiếu */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo mã phiếu (#101, #201), nhà cung cấp, chi nhánh, người lập, sản phẩm, số lô..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Lọc Tháng */}
            <div className="w-[155px]">
              <CustomSelect
                value={selectedMonth}
                onChange={setSelectedMonth}
                options={[
                  { value: 'ALL', label: '🗓️ Tất cả các tháng' },
                  ...Array.from({ length: 12 }, (_, i) => ({
                    value: String(i + 1),
                    label: `Tháng ${i + 1}`
                  }))
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={false}
              />
            </div>

            {/* Lọc Năm */}
            <div className="w-[140px]">
              <CustomSelect
                value={selectedYear}
                onChange={setSelectedYear}
                options={[
                  { value: 'ALL', label: 'Tất cả các năm' },
                  { value: '2024', label: 'Năm 2024' },
                  { value: '2025', label: 'Năm 2025' },
                  { value: '2026', label: 'Năm 2026' },
                  { value: '2027', label: 'Năm 2027' }
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Thẻ Thống Kê Tổng Tiền & Số Lượng Nhập - Xuất Trong Kỳ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase">Tổng Tiền Nhập Kho</span>
            <ArrowDownToLine className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-black text-emerald-700">{formatVND(totalImportAmount)}</p>
          <p className="text-[11px] text-slate-500 font-medium">
            {filteredImports.length} phiếu nhập • <strong>{totalImportQty.toLocaleString('vi-VN')}</strong> ĐVT
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#BDEFD4] shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#036666] uppercase">Tổng Tiền Xuất Kho</span>
            <ArrowUpFromLine className="w-4 h-4 text-[#248277]" />
          </div>
          <p className="text-xl font-black text-[#036666]">{formatVND(totalExportAmount)}</p>
          <p className="text-[11px] text-slate-500 font-medium">
            {filteredExports.length} phiếu xuất • <strong>{totalExportQty.toLocaleString('vi-VN')}</strong> ĐVT
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-indigo-700 uppercase">Tổng Giá Trị Lưu Chuyển</span>
            <DollarSign className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-xl font-black text-indigo-700">
            {formatVND(totalImportAmount + totalExportAmount)}
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            Tổng cộng {filteredImports.length + filteredExports.length} phiếu trong kỳ
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase">Chênh Lệch Nhập – Xuất</span>
            <PackageCheck className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-xl font-black text-amber-700">
            {formatVND(Math.abs(totalImportAmount - totalExportAmount))}
          </p>
          <p className="text-[11px] text-slate-500 font-medium">
            {totalImportAmount >= totalExportAmount ? 'Giá trị nhập cao hơn xuất' : 'Giá trị xuất cao hơn nhập'}
          </p>
        </div>
      </div>

      {/* ĐỒ THỊ 1: SO SÁNH NHẬP KHO - XUẤT KHO CẢ NĂM (TỪNG THÁNG TRONG NĂM) */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#E8F8F0] text-[#036666] rounded-xl border border-[#BDEFD4]">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                Đồ Thị So Sánh Nhập Kho - Xuất Kho Cả Năm (T1 - T12/{activeYear})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Phân tích biến động luân chuyển hàng hóa theo 12 tháng trong Năm {activeYear} — Bấm vào cột tháng để lọc chi tiết phiếu của tháng đó
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-xs font-semibold bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gradient-to-t from-emerald-600 to-[#248277]"></span>
                <span className="text-slate-700">Nhập kho</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gradient-to-t from-blue-600 to-indigo-500"></span>
                <span className="text-slate-700">Xuất kho</span>
              </div>
            </div>

            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setChartMetric('amount')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMetric === 'amount'
                    ? 'bg-white text-[#036666] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Theo Giá Trị (VNĐ)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('quantity')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartMetric === 'quantity'
                    ? 'bg-white text-[#036666] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Theo Sản Lượng (ĐVT)
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <div className="relative h-64 border-b border-slate-200 flex items-end justify-between gap-1 sm:gap-2 px-1 sm:px-4">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
            </div>

            {monthlyChartData.map((m, idx) => {
              const impVal = chartMetric === 'amount' ? m.importAmount : m.importQty;
              const expVal = chartMetric === 'amount' ? m.exportAmount : m.exportQty;
              const impPct = impVal > 0 ? Math.min(100, Math.max(8, (impVal / maxMonthlyMetricVal) * 100)) : 2;
              const expPct = expVal > 0 ? Math.min(100, Math.max(8, (expVal / maxMonthlyMetricVal) * 100)) : 2;
              const isSelectedM = String(selectedMonth) === String(m.monthNum);
              const isHovered = hoveredMonth === idx;

              return (
                <div
                  key={m.monthNum}
                  onMouseEnter={() => setHoveredMonth(idx)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  onClick={() => setSelectedMonth(isSelectedM ? 'ALL' : String(m.monthNum))}
                  className="relative flex-1 flex flex-col items-center h-full justify-end group z-10 cursor-pointer"
                >
                  {isHovered && (
                    <div className="absolute -top-24 bg-slate-900 text-white text-[11px] p-2.5 rounded-xl shadow-xl z-30 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95">
                      <p className="font-bold border-b border-slate-700 pb-1 mb-1 text-emerald-400">
                        {m.fullMonthName} {isSelectedM ? '(Đang lọc)' : ''}
                      </p>
                      <div className="space-y-0.5 font-medium">
                        <p className="text-emerald-300">
                          📥 Nhập: <strong>{chartMetric === 'amount' ? formatVND(m.importAmount) : `${m.importQty} sản phẩm`}</strong> ({m.importCount} phiếu)
                        </p>
                        <p className="text-blue-300">
                          📤 Xuất: <strong>{chartMetric === 'amount' ? formatVND(m.exportAmount) : `${m.exportQty} sản phẩm`}</strong> ({m.exportCount} phiếu)
                        </p>
                        <p className="text-slate-300 pt-0.5 border-t border-slate-800">
                          Chênh lệch: <strong>{chartMetric === 'amount' ? formatVND(m.importAmount - m.exportAmount) : `${m.importQty - m.exportQty} ĐVT`}</strong>
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full pb-1">
                    <div
                      style={{ height: `${impPct}%` }}
                      className={`w-full max-w-[14px] sm:max-w-[20px] rounded-t-md transition-all ${
                        impVal > 0
                          ? 'bg-gradient-to-t from-emerald-600 via-[#248277] to-[#358F80] hover:brightness-125 shadow-2xs'
                          : 'bg-slate-200/70'
                      }`}
                    ></div>
                    <div
                      style={{ height: `${expPct}%` }}
                      className={`w-full max-w-[14px] sm:max-w-[20px] rounded-t-md transition-all ${
                        expVal > 0
                          ? 'bg-gradient-to-t from-blue-600 via-indigo-600 to-indigo-400 hover:brightness-125 shadow-2xs'
                          : 'bg-slate-200/70'
                      }`}
                    ></div>
                  </div>

                  <div className="mt-2 h-6 flex items-center justify-center">
                    <span className={`text-[10px] sm:text-xs font-bold ${
                      isSelectedM
                        ? 'text-[#036666] bg-[#E8F8F0] px-1.5 py-0.5 rounded-full border border-[#BDEFD4]'
                        : (m.importCount > 0 || m.exportCount > 0)
                        ? 'text-slate-700'
                        : 'text-slate-400'
                    }`}>
                      {m.monthName}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ĐỒ THỊ 2: THỐNG KÊ CHI TIẾT THEO NGÀY TRONG THÁNG */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
                <Activity className="w-5 h-5" />
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                Đồ Thị Thống Kê Nhập - Xuất Theo Ngày Trong Tháng (Tháng {activeMonthNum}/{activeYear})
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Diễn biến nhập - xuất từng ngày trong Tháng {activeMonthNum}/{activeYear} (01/{String(activeMonthNum).padStart(2, '0')} – {String(daysInActiveMonth).padStart(2, '0')}/{String(activeMonthNum).padStart(2, '0')}/{activeYear})
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-t from-emerald-600 to-[#248277]"></span>
              <span className="text-slate-700">Nhập trong ngày</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gradient-to-t from-blue-600 to-indigo-500"></span>
              <span className="text-slate-700">Xuất trong ngày</span>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <div className="relative h-56 border-b border-slate-200 flex items-end justify-between gap-0.5 sm:gap-1.5 px-1 sm:px-3">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-40">
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
              <div className="border-b border-dashed border-slate-200 w-full"></div>
            </div>

            {activeMonthDaysData.map((d, idx) => {
              const impVal = chartMetric === 'amount' ? d.importAmount : d.importQty;
              const expVal = chartMetric === 'amount' ? d.exportAmount : d.exportQty;
              const impPct = impVal > 0 ? Math.min(100, Math.max(8, (impVal / maxDayMetricVal) * 100)) : 2;
              const expPct = expVal > 0 ? Math.min(100, Math.max(8, (expVal / maxDayMetricVal) * 100)) : 2;
              const isHovered = hoveredDay === idx;

              return (
                <div
                  key={d.dayNum}
                  onMouseEnter={() => setHoveredDay(idx)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="relative flex-1 flex flex-col items-center h-full justify-end group z-10"
                >
                  {isHovered && (
                    <div className="absolute -top-24 bg-slate-900 text-white text-[11px] p-2.5 rounded-xl shadow-xl z-30 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95">
                      <p className="font-bold border-b border-slate-700 pb-1 mb-1 text-emerald-400">
                        {d.fullDateLabel}
                      </p>
                      <div className="space-y-0.5 font-medium">
                        <p className="text-emerald-300">
                          📥 Nhập: <strong>{chartMetric === 'amount' ? formatVND(d.importAmount) : `${d.importQty} sản phẩm`}</strong> ({d.importCount} phiếu)
                        </p>
                        <p className="text-blue-300">
                          📤 Xuất: <strong>{chartMetric === 'amount' ? formatVND(d.exportAmount) : `${d.exportQty} sản phẩm`}</strong> ({d.exportCount} phiếu)
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="w-full flex items-end justify-center gap-0.5 h-full pb-1">
                    <div
                      style={{ height: `${impPct}%` }}
                      className={`w-full max-w-[10px] sm:max-w-[14px] rounded-t transition-all ${
                        impVal > 0
                          ? 'bg-gradient-to-t from-emerald-600 via-[#248277] to-[#358F80] shadow-2xs'
                          : 'bg-slate-200/70'
                      }`}
                    ></div>
                    <div
                      style={{ height: `${expPct}%` }}
                      className={`w-full max-w-[10px] sm:max-w-[14px] rounded-t transition-all ${
                        expVal > 0
                          ? 'bg-gradient-to-t from-blue-600 via-indigo-600 to-indigo-400 shadow-2xs'
                          : 'bg-slate-200/70'
                      }`}
                    ></div>
                  </div>

                  <div className={`mt-1.5 text-[9px] sm:text-[10px] font-bold ${
                    d.importCount > 0 || d.exportCount > 0 ? 'text-slate-700' : 'text-slate-400'
                  }`}>
                    {d.dayNum}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bảng tổng hợp theo từng tháng (khi chọn Tất cả các tháng) */}
      {monthlySummary.length > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#248277]" />
              <span>Bảng Tổng Hợp Nhập – Xuất Theo Tháng ({selectedYear === 'ALL' ? 'Các năm' : `Năm ${selectedYear}`})</span>
            </h3>
            <span className="text-[11px] text-slate-400">Bấm vào từng tháng để lọc nhanh các phiếu của tháng đó</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {monthlySummary.map((item) => {
              const isSelectedMonth = String(selectedMonth) === String(item.month);
              return (
                <div
                  key={item.month}
                  onClick={() => setSelectedMonth(isSelectedMonth ? 'ALL' : String(item.month))}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelectedMonth
                      ? 'bg-[#E8F8F0] border-[#248277] ring-2 ring-[#248277]/20'
                      : 'bg-slate-50/70 hover:bg-[#F0FAF5] border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-black text-xs text-[#036666]">Tháng {item.month}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                      {item.importCount + item.exportCount} phiếu
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Nhập ({item.importCount} phiếu):</span>
                      <span className="font-bold text-emerald-700">{formatVND(item.importAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Xuất ({item.exportCount} phiếu):</span>
                      <span className="font-bold text-[#036666]">{formatVND(item.exportAmount)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BẢNG CHI TIẾT CÁC PHIẾU NHẬP - XUẤT ĐÃ TẠO TRONG THÁNG / NĂM */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#248277]" />
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wide">
              Chi tiết các phiếu nhập – xuất đã tạo ({periodLabel}) — {combinedTickets.length} phiếu
            </h3>
          </div>

          {/* Tabs chuyển nhanh Tất cả / Chỉ Phiếu Nhập / Chỉ Phiếu Xuất */}
          <div className="inline-flex items-center bg-slate-100 rounded-xl p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTicketTypeTab('ALL')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                ticketTypeTab === 'ALL' ? 'bg-[#248277] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({filteredImports.length + filteredExports.length})
            </button>
            <button
              type="button"
              onClick={() => setTicketTypeTab('IMPORT')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                ticketTypeTab === 'IMPORT' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phiếu Nhập ({filteredImports.length})
            </button>
            <button
              type="button"
              onClick={() => setTicketTypeTab('EXPORT')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                ticketTypeTab === 'EXPORT' ? 'bg-[#036666] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Phiếu Xuất ({filteredExports.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Mã Phiếu</th>
                <th className="py-3.5 px-3">Loại Chứng Từ</th>
                <th className="py-3.5 px-3">Thời Gian Tạo</th>
                <th className="py-3.5 px-3">Điểm Kho</th>
                <th className="py-3.5 px-3">Nhà Cung Cấp / Mục Đích Xuất</th>
                <th className="py-3.5 px-3">Người Lập</th>
                <th className="py-3.5 px-3 text-center">Tổng SL</th>
                <th className="py-3.5 px-3 text-right">Tổng Tiền</th>
                <th className="py-3.5 px-4 text-center">Chi Tiết & Lưu File</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Đang tổng hợp dữ liệu báo cáo nhập xuất kho...
                  </td>
                </tr>
              ) : combinedTickets.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Không có phiếu nhập hoặc phiếu xuất nào được tạo trong kỳ lọc này
                  </td>
                </tr>
              ) : (
                combinedTickets.map((t) => {
                  const isImport = t.kind === 'IMPORT';
                  return (
                    <tr key={`${t.kind}-${t.receiptId}`} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        #{t.receiptId}
                      </td>
                      <td className="py-3.5 px-3">
                        {isImport ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <ArrowDownToLine className="w-3 h-3" />
                            <span>Phiếu Nhập</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E8F8F0] text-[#036666] border border-[#BDEFD4]">
                            <ArrowUpFromLine className="w-3 h-3" />
                            <span>Phiếu Xuất</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 font-medium whitespace-nowrap">
                        {new Date(t.receiptDate).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 font-medium">
                        {t.branchName}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-800">
                        {t.partnerOrTarget}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {t.employeeName || 'Nhân viên'}
                      </td>
                      <td className="py-3.5 px-3 text-center font-bold text-slate-900">
                        {t.totalQty}
                      </td>
                      <td className={`py-3.5 px-3 text-right font-black text-sm ${isImport ? 'text-emerald-600' : 'text-[#036666]'}`}>
                        {formatVND(t.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedTicket(t);
                              setSelectedTicketKind(t.kind);
                            }}
                            title="Xem chi tiết các dòng sản phẩm & lô hàng trong phiếu"
                            className="p-1.5 text-slate-500 hover:text-[#248277] hover:bg-[#E8F8F0] rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownloadSingleTicketCSV(t, t.kind)}
                            title="Lưu chi tiết phiếu này thành file CSV / Excel"
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          {onSelectTicketForPrint && (
                            <button
                              onClick={() => onSelectTicketForPrint(t, t.kind)}
                              title="In chứng từ / Lưu PDF"
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Xem Chi Tiết Phiếu Nhập / Phiếu Xuất & Lưu File */}
      <Modal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        title={
          selectedTicketKind === 'IMPORT'
            ? `Chi Tiết Phiếu Nhập Kho #${selectedTicket?.receiptId}`
            : `Chi Tiết Phiếu Xuất Kho #${selectedTicket?.receiptId}`
        }
        subtitle={
          selectedTicketKind === 'IMPORT'
            ? `Nhà cung cấp: ${selectedTicket?.supplierName || ''}`
            : `Mục đích xuất: ${getExportTypeLabel(selectedTicket?.exportType)}`
        }
        maxWidth="max-w-3xl"
      >
        {selectedTicket && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="space-y-1">
                <p><strong>Thời gian lập:</strong> {new Date(selectedTicket.receiptDate).toLocaleString('vi-VN')}</p>
                <p><strong>Điểm kho:</strong> {selectedTicket.branchName}</p>
                {selectedTicketKind === 'EXPORT' && selectedTicket.targetBranchName && (
                  <p className="text-purple-700 font-bold"><strong>Chi nhánh nhận:</strong> {selectedTicket.targetBranchName}</p>
                )}
              </div>
              <div className="space-y-1">
                <p><strong>Người lập phiếu:</strong> {selectedTicket.employeeName}</p>
                <p><strong>Trạng thái:</strong> <span className="text-emerald-700 font-bold">{selectedTicket.status || 'COMPLETED'}</span></p>
                <p><strong>Ghi chú:</strong> {selectedTicket.notes || 'Không có ghi chú'}</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-left">Sản phẩm mỹ phẩm</th>
                    <th className="py-2.5 px-2 text-center">Số lô</th>
                    <th className="py-2.5 px-2 text-center">Ngày SX (MFG)</th>
                    <th className="py-2.5 px-2 text-center">HSD (EXP)</th>
                    <th className="py-2.5 px-2 text-center">Số lượng</th>
                    <th className="py-2.5 px-3 text-right">Đơn giá</th>
                    <th className="py-2.5 px-3 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedTicket.details?.map((d, i) => {
                    const sub = Number(d.subtotal) || (Number(d.quantity) || 0) * (Number(d.unitPrice) || 0);
                    return (
                      <tr key={i}>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{d.productName}</td>
                        <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-600">{d.batchCode || 'N/A'}</td>
                        <td className="py-2.5 px-2 text-center font-mono text-slate-600">{d.manufactureDate || 'N/A'}</td>
                        <td className="py-2.5 px-2 text-center font-mono text-amber-700 font-medium">{d.expiryDate || 'N/A'}</td>
                        <td className="py-2.5 px-2 text-center font-black text-emerald-700">{d.quantity}</td>
                        <td className="py-2.5 px-3 text-right">{formatVND(d.unitPrice)}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#036666]">{formatVND(sub)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold border-t border-slate-200">
                    <td colSpan="6" className="py-2.5 px-3 text-right uppercase">Tổng giá trị phiếu:</td>
                    <td className="py-2.5 px-3 text-right text-[#036666] text-sm font-black">
                      {formatVND(selectedTicket.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                onClick={() => handleDownloadSingleTicketCSV(selectedTicket, selectedTicketKind)}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 text-[#036666] border border-[#BDEFD4] rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#248277]" />
                <span>Lưu Chi Tiết Phiếu Thành File (.CSV)</span>
              </button>

              {onSelectTicketForPrint && (
                <button
                  onClick={() => {
                    const t = selectedTicket;
                    const k = selectedTicketKind;
                    setSelectedTicket(null);
                    onSelectTicketForPrint(t, k);
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>In Chứng Từ / Xuất PDF</span>
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
