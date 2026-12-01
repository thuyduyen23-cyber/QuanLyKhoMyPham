import React, { useState, useEffect } from 'react';
import {
  ArrowUpFromLine,
  Plus,
  Eye,
  Printer,
  Trash,
  AlertTriangle,
  Building,
  Calendar,
  CheckCircle2,
  Search,
  BarChart3,
  FileText,
  PackageCheck,
  DollarSign,
  TrendingUp,
  Package,
  XCircle,
  Info,
  ShieldAlert,
  Boxes,
  Split,
  Download
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';

export default function ExportTicketsView({ onSelectTicketForPrint }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [branches, setBranches] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Thống kê
  const currentYear = new Date().getFullYear();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedExportType, setSelectedExportType] = useState('ALL');

  // Modal Create
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [branchId, setBranchId] = useState('');
  const [targetBranchId, setTargetBranchId] = useState('');
  const [exportType, setExportType] = useState('TRANSFER');
  const [notes, setNotes] = useState('');
  const [details, setDetails] = useState([
    {
      productId: '',
      batchId: '',
      quantity: 10,
      unitPrice: 890000
    }
  ]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  // Modal View Details
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const getBatchDaysUntilExpiry = (b) => {
    if (!b) return 9999;
    if (typeof b.daysUntilExpiry === 'number') {
      return b.daysUntilExpiry;
    }
    if (!b.expiryDate) return 9999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(String(b.expiryDate).slice(0, 10));
    exp.setHours(0, 0, 0, 0);
    return Math.round((exp - today) / (1000 * 60 * 60 * 24));
  };

  const isBatchExpired = (b) => {
    if (!b) return false;
    if (b.expiryStatus === 'EXPIRED') return true;
    return getBatchDaysUntilExpiry(b) < 0;
  };

  const isBatchExpiringSoon = (b) => {
    if (!b) return false;
    if (b.expiryStatus === 'EXPIRING_SOON') return true;
    const days = getBatchDaysUntilExpiry(b);
    return days >= 0 && days <= 90;
  };

  const isBatchForDisposalOnly = (b) => {
    return isBatchExpired(b) || isBatchExpiringSoon(b);
  };

  const getValidBatchesForProduct = (prodId, type = exportType, batchList = batches) => {
    const allProdBatches = (batchList || [])
      .filter(b => Number(b.productId) === Number(prodId) && (Number(b.quantity) || 0) > 0)
      .sort((a, b) => String(a.expiryDate || '2099-12-31').localeCompare(String(b.expiryDate || '2099-12-31')));
    if (type === 'DISPOSAL') {
      return allProdBatches.filter(b => isBatchForDisposalOnly(b));
    }
    return allProdBatches.filter(b => !isBatchForDisposalOnly(b));
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, bRes, pRes, batchRes, supRes, brandRes] = await Promise.all([
        warehouseService.getExportTickets(),
        warehouseService.getBranches(),
        warehouseService.getProducts(),
        warehouseService.getBatches(),
        warehouseService.getSuppliers(),
        warehouseService.getBrands()
      ]);
      const loadedBatches = batchRes.batches || [];
      const loadedSuppliers = supRes.suppliers || [];
      const loadedBrands = brandRes.brands || [];
      const loadedProducts = (pRes.products || []).map(p => {
        const pBatches = loadedBatches.filter(b => Number(b.productId) === Number(p.productId));
        if (pBatches.length > 0) {
          const sumBatchQty = pBatches.reduce((sum, b) => sum + Math.max(0, Number(b.quantity) || 0), 0);
          return { ...p, stockQuantity: sumBatchQty };
        }
        return p;
      });
      setTickets(tRes.tickets);
      setBranches(bRes.branches);
      setSuppliers(loadedSuppliers);
      setBrands(loadedBrands);
      setProducts(loadedProducts);
      setBatches(loadedBatches);

      const activeBranches = (bRes.branches || []).filter(b => b.isActive !== false);
      if (activeBranches.length > 0) setBranchId(activeBranches[0].branchId);
      if (activeBranches.length > 1) setTargetBranchId(activeBranches[1].branchId);
      const activeProds = loadedProducts.filter(p => p.status !== 'INACTIVE' && p.status !== 'DISCONTINUED');
      if (activeProds.length > 0) {
        const prod = activeProds[0];
        setDetails([
          {
            productId: prod.productId,
            batchId: '',
            quantity: 5,
            unitPrice: prod.importPrice || 0
          }
        ]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addLine = () => {
    const availableProds = products.filter(p => {
      if (p.status === 'INACTIVE' || p.status === 'DISCONTINUED') return false;
      const validB = getValidBatchesForProduct(p.productId, exportType, batches);
      return validB.reduce((s, b) => s + (Number(b.quantity) || 0), 0) > 0;
    });
    const p = availableProds[0] || products.find(item => item.status !== 'INACTIVE' && item.status !== 'DISCONTINUED') || products[0];
    setDetails([
      ...details,
      {
        productId: p ? p.productId : '',
        batchId: '',
        quantity: 1,
        unitPrice: p ? (p.importPrice || 0) : 0
      }
    ]);
  };

  const removeLine = (index) => {
    if (details.length <= 1) return;
    setDetails(details.filter((_, idx) => idx !== index));
  };

  const updateLine = (index, field, value) => {
    const next = [...details];
    next[index][field] = value;
    if (field === 'productId') {
      const p = products.find(item => item.productId === Number(value));
      if (p) {
        next[index].unitPrice = p.importPrice || 0;
        next[index].batchId = '';
      }
    }
    setDetails(next);
  };

  const handleSplitBatchLine = (idx, selectedBatch) => {
    const currentLine = details[idx];
    const availForCurrentLine = Math.max(0, Number(selectedBatch.quantity) || 0);
    const excessQty = Number(currentLine.quantity) - availForCurrentLine;
    if (excessQty <= 0) return;

    const next = [...details];
    // Dòng hiện tại nhận đúng số lượng tồn khả dụng còn lại của lô này
    next[idx] = {
      ...currentLine,
      quantity: availForCurrentLine
    };

    // Tính số lượng đã bị chọn tạm trên các dòng trong phiếu (sau khi đã cập nhật dòng idx)
    const getTempRemainingForBatch = (b) => {
      const used = next.reduce((sum, lineItem) => {
        if (String(lineItem.batchId) === String(b.batchId)) {
          return sum + (Number(lineItem.quantity) || 0);
        }
        return sum;
      }, 0);
      return Math.max(0, (Number(b.quantity) || 0) - used);
    };

    // Tìm các lô hợp lệ tiếp theo vẫn còn tồn tạm > 0 của sản phẩm này
    const candidateBatches = getValidBatchesForProduct(currentLine.productId, exportType, batches)
      .filter(b => String(b.batchId) !== String(selectedBatch.batchId) && getTempRemainingForBatch(b) > 0);

    const nextBatch = candidateBatches[0];

    // Thêm dòng mới cho số lượng còn lại (gán tự động sang lô kế tiếp còn hàng)
    next.splice(idx + 1, 0, {
      productId: currentLine.productId,
      batchId: nextBatch ? nextBatch.batchId : '',
      batchCode: nextBatch ? nextBatch.batchCode : '',
      quantity: excessQty,
      unitPrice: currentLine.unitPrice
    });

    setDetails(next);
  };

  const calculateTotal = () => {
    return details.reduce((sum, d) => sum + (Number(d.quantity) || 0) * (Number(d.unitPrice) || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    if (!branchId) {
      setErrorMsg('Vui lòng chọn Kho xuất hàng!');
      setSaving(false);
      return;
    }
    if (!exportType) {
      setErrorMsg('Vui lòng chọn Mục đích xuất kho!');
      setSaving(false);
      return;
    }

    if (exportType === 'TRANSFER') {
      if (!targetBranchId) {
        setErrorMsg('Vui lòng chọn chi nhánh tiếp nhận hàng khi xuất luân chuyển nội bộ!');
        setSaving(false);
        return;
      }
      if (Number(targetBranchId) === Number(branchId)) {
        setErrorMsg('Chi nhánh tiếp nhận phải khác với chi nhánh xuất hàng!');
        setSaving(false);
        return;
      }
    }

    if (!details || details.length === 0) {
      setErrorMsg('Phiếu xuất kho phải có ít nhất 1 dòng sản phẩm!');
      setSaving(false);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Theo dõi tổng số lượng đã chọn theo từng Sản phẩm và từng Lô giữa các dòng trong cùng phiếu xuất
    const productRequestedSum = {};
    const batchRequestedSum = {};

    // Kiểm tra đầy đủ thông tin và số lượng hợp lệ cho từng dòng
    for (let i = 0; i < details.length; i++) {
      const line = details[i];
      if (!line.productId) {
        setErrorMsg(`Dòng ${i + 1}: Vui lòng chọn Sản phẩm mỹ phẩm cần xuất!`);
        setSaving(false);
        return;
      }
      const prod = products.find(p => Number(p.productId) === Number(line.productId));
      const reqQty = Number(line.quantity) || 0;
      if (line.quantity === '' || line.quantity === null || reqQty <= 0) {
        setErrorMsg(`Dòng ${i + 1}: Số lượng xuất của sản phẩm '${prod?.productName || 'mỹ phẩm'}' phải lớn hơn 0!`);
        setSaving(false);
        return;
      }

      const pKey = String(line.productId);
      productRequestedSum[pKey] = (productRequestedSum[pKey] || 0) + reqQty;

      if (prod && prod.stockQuantity < productRequestedSum[pKey]) {
        setErrorMsg(`Dòng ${i + 1}: Tổng số lượng yêu cầu xuất của '${prod.productName}' trên các dòng (${productRequestedSum[pKey]}) vượt quá tổng tồn kho (${prod.stockQuantity})!`);
        setSaving(false);
        return;
      }

      const validBatches = getValidBatchesForProduct(line.productId, exportType, batches);

      if (validBatches.length === 0) {
        setErrorMsg(
          exportType === 'DISPOSAL'
            ? `Dòng ${i + 1}: Sản phẩm '${prod?.productName}' không có lô hàng cận date hoặc quá hạn nào để xuất hủy!`
            : `Dòng ${i + 1}: Sản phẩm '${prod?.productName}' không có lô hàng còn hạn an toàn để xuất (các lô cận date / quá hạn không được xuất kho, chỉ được phép Xuất hủy)!`
        );
        setSaving(false);
        return;
      }

      const totalValidBatchQty = validBatches.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);
      if (productRequestedSum[pKey] > totalValidBatchQty) {
        setErrorMsg(
          exportType === 'DISPOSAL'
            ? `Dòng ${i + 1}: Sản phẩm '${prod?.productName}' chỉ có tổng cộng ${totalValidBatchQty} ${prod?.unit || 'ĐVT'} thuộc lô cận date / quá hạn để xuất hủy (tổng yêu cầu: ${productRequestedSum[pKey]})!`
            : `Dòng ${i + 1}: Sản phẩm '${prod?.productName}' chỉ có tổng cộng ${totalValidBatchQty} ${prod?.unit || 'ĐVT'} thuộc các lô còn hạn an toàn để xuất (tổng yêu cầu trên phiếu: ${productRequestedSum[pKey]}). Lô cận date hoặc quá hạn chỉ được phép Xuất hủy!`
        );
        setSaving(false);
        return;
      }

      if (line.batchId) {
        const selBatch = validBatches.find(
          b => String(b.batchId) === String(line.batchId) || (b.batchCode && b.batchCode === line.batchCode)
        );
        if (!selBatch) {
          setErrorMsg(
            exportType === 'DISPOSAL'
              ? `Dòng ${i + 1}: Chỉ được phép chọn lô cận date hoặc đã quá hạn khi Xuất hủy!`
              : `Dòng ${i + 1}: Lô đã chọn là lô cận date hoặc đã quá hạn! Lô cận date không được phép xuất kho, chỉ được phép chọn Xuất hủy.`
          );
          setSaving(false);
          return;
        }
        const bKey = String(selBatch.batchCode || selBatch.batchId);
        batchRequestedSum[bKey] = (batchRequestedSum[bKey] || 0) + reqQty;

        if (batchRequestedSum[bKey] > Number(selBatch.quantity)) {
          setErrorMsg(
            `Dòng ${i + 1}: Tổng số lượng xuất của lô ${selBatch.batchCode} trên các dòng (${batchRequestedSum[bKey]}) vượt quá tồn kho thực tế của lô này (${selBatch.quantity} ${prod?.unit || 'ĐVT'}). Vui lòng chọn lô khác cho dòng ${i + 1} hoặc bấm "Tách dòng xuất kho"!`
          );
          setSaving(false);
          return;
        }
      }
    }

    try {
      const payload = {
        branchId: Number(branchId),
        targetBranchId: exportType === 'TRANSFER' ? Number(targetBranchId) : null,
        exportType,
        notes,
        details: details.map(d => {
          const matchedBatch = batches.find(b => String(b.batchId) === String(d.batchId));
          return {
            productId: Number(d.productId),
            batchId: d.batchId ? Number(d.batchId) : null,
            batchCode: matchedBatch ? matchedBatch.batchCode : (d.batchCode || null),
            quantity: Number(d.quantity),
            unitPrice: Number(d.unitPrice)
          };
        })
      };

      const res = await warehouseService.createExportTicket(payload, user);
      setIsModalOpen(false);
      setSuccessNotice(`Lập phiếu xuất kho #${res.receiptId} thành công! Số lượng hàng hóa trong kho đã được trừ giảm tương ứng.`);
      setTimeout(() => setSuccessNotice(''), 6000);
      await loadData();
    } catch (err) {
      console.error("Export error caught:", err);
      setErrorMsg(err.message || 'Lỗi khi lập phiếu xuất kho');
    } finally {
      setSaving(false);
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  // Lọc phiếu xuất theo Tháng, Năm, Điểm kho, Loại xuất, Từ khóa
  const filteredTickets = tickets.filter((t) => {
    const d = new Date(t.receiptDate);
    const ticketMonth = d.getMonth() + 1; // 1..12
    const ticketYear = d.getFullYear();

    const matchMonth = selectedMonth === 'ALL' || ticketMonth === Number(selectedMonth);
    const matchYear = selectedYear === 'ALL' || ticketYear === Number(selectedYear);
    const matchBranch = selectedBranch === 'ALL' || String(t.branchId) === String(selectedBranch);
    const matchExportType = selectedExportType === 'ALL' || t.exportType === selectedExportType;

    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      String(t.receiptId).includes(q) ||
      t.branchName?.toLowerCase().includes(q) ||
      t.employeeName?.toLowerCase().includes(q) ||
      t.notes?.toLowerCase().includes(q) ||
      t.details?.some(
        (line) =>
          line.productName?.toLowerCase().includes(q) ||
          line.sku?.toLowerCase().includes(q) ||
          line.batchCode?.toLowerCase().includes(q)
      );

    return matchMonth && matchYear && matchBranch && matchExportType && matchQuery;
  });

  // Thống kê lịch sử xuất kho theo tuỳ chọn Tháng, Năm, Điểm kho, Loại xuất
  const statsTotalTickets = filteredTickets.length;
  const statsTotalAmount = filteredTickets.reduce((sum, t) => sum + (Number(t.totalAmount) || 0), 0);
  const statsTotalQuantity = filteredTickets.reduce((sum, t) => {
    const qty = t.totalQuantity || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
    return sum + qty;
  }, 0);

  // Thống kê theo loại hình xuất kho trong kỳ lọc
  const exportTypeMap = {
    TRANSFER: { name: 'Luân chuyển chi nhánh (Nội bộ)', count: 0, total: 0, quantity: 0, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
    DISPOSAL: { name: 'Xuất hủy hàng quá hạn sử dụng', count: 0, total: 0, quantity: 0, color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' },
    RETURN_SUPPLIER: { name: 'Xuất trả Nhà cung cấp (Hàng hỏng / lỗi)', count: 0, total: 0, quantity: 0, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' }
  };

  filteredTickets.forEach((t) => {
    const type = t.exportType || 'TRANSFER';
    if (!exportTypeMap[type]) {
      exportTypeMap[type] = { name: type, count: 0, total: 0, quantity: 0, color: 'text-slate-700', bg: 'bg-slate-50 border-slate-200' };
    }
    exportTypeMap[type].count += 1;
    exportTypeMap[type].total += Number(t.totalAmount) || 0;
    exportTypeMap[type].quantity += Number(t.totalQuantity) || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
  });

  const exportTypeStatsList = Object.entries(exportTypeMap)
    .filter(([_, data]) => data.count > 0)
    .map(([key, data]) => ({ key, ...data }));

  // Thống kê theo chi nhánh xuất kho phát sinh trong kỳ
  const branchStatsMap = {};
  filteredTickets.forEach((t) => {
    const bName = t.branchName || 'Kho Tổng';
    if (!branchStatsMap[bName]) {
      branchStatsMap[bName] = { count: 0, total: 0, quantity: 0 };
    }
    branchStatsMap[bName].count += 1;
    branchStatsMap[bName].total += Number(t.totalAmount) || 0;
    branchStatsMap[bName].quantity += Number(t.totalQuantity) || t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
  });
  const branchStatsList = Object.entries(branchStatsMap).map(([name, data]) => ({
    name,
    count: data.count,
    total: data.total,
    quantity: data.quantity
  }));

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ArrowUpFromLine className="w-6 h-6 text-[#248277]" />
            <span>Điều Phối Xuất Kho & Luân Chuyển Phân Phối</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Xuất thương mại kênh bán lẻ, phân phối đại lý, luân chuyển đa kho và xuất hủy tiêu chuẩn theo nguyên tắc FEFO
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#248277] to-[#14746F] hover:from-[#14746F] hover:to-[#036666] text-white rounded-2xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all shrink-0 active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Khởi Tạo Phiếu Xuất</span>
        </button>
      </div>

      {/* Thông báo cập nhật tồn kho khi xuất kho */}
      {successNotice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-medium flex items-center gap-3 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* BỘ LỌC ĐIỀU PHỐI XUẤT KHO: THÁNG / NĂM / ĐIỂM KHO / MỤC ĐÍCH XUẤT */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã phiếu (#201), kho xuất, người lập, sản phẩm, ghi chú..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
          </div>

          {/* Quick Selects: Tháng, Năm, Điểm Kho, Loại Xuất */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Chọn Tháng */}
            <div className="w-[155px]">
              <CustomSelect
                value={selectedMonth}
                onChange={setSelectedMonth}
                options={[
                  { value: 'ALL', label: '🗓️ Tất cả các tháng' },
                  ...Array.from({ length: 12 }, (_, i) => ({
                    value: String(i + 1),
                    label: `Tháng ${i + 1}`,
                  })),
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={false}
              />
            </div>

            {/* Chọn Năm */}
            <div className="w-[140px]">
              <CustomSelect
                value={selectedYear}
                onChange={setSelectedYear}
                options={[
                  { value: 'ALL', label: 'Tất cả các năm' },
                  { value: '2024', label: 'Năm 2024' },
                  { value: '2025', label: 'Năm 2025' },
                  { value: '2026', label: 'Năm 2026' },
                  { value: '2027', label: 'Năm 2027' },
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={false}
              />
            </div>

            {/* Chọn Điểm Kho Xuất */}
            <div className="min-w-[190px] max-w-[230px]">
              <CustomSelect
                value={selectedBranch}
                onChange={setSelectedBranch}
                options={[
                  { value: 'ALL', label: '🏬 Tất cả điểm kho' },
                  ...branches.map((b) => ({ value: String(b.branchId), label: b.branchName })),
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={branches.length > 5}
              />
            </div>

            {/* Chọn Loại Xuất / Mục Đích */}
            <div className="min-w-[170px] max-w-[240px]">
              <CustomSelect
                value={selectedExportType}
                onChange={setSelectedExportType}
                options={[
                  { value: 'ALL', label: '📦 Tất cả loại xuất' },
                  { value: 'TRANSFER', label: '🔄 Luân chuyển chi nhánh' },
                  { value: 'DISPOSAL', label: '⚠️ Xuất hủy hàng quá hạn' },
                  { value: 'RETURN_SUPPLIER', label: '↩️ Trả nhà cung cấp (Hàng hỏng)' },
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI THỐNG KÊ ĐIỀU PHỐI XUẤT KHO THEO THÁNG & NĂM */}
      <div className="bg-gradient-to-br from-[#248277]/10 via-[#56AB91]/5 to-white p-5 rounded-2xl border border-[#BDEFD4] shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#BDEFD4]/70 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#248277]" />
            <h3 className="font-bold text-sm text-slate-800">
              Thống Kê Điều Phối Xuất Kho{' '}
              <span className="text-[#036666]">
                {selectedMonth === 'ALL' ? 'Toàn bộ các tháng' : `Tháng ${selectedMonth}`},{' '}
                {selectedYear === 'ALL' ? 'Tất cả các năm' : `Năm ${selectedYear}`}
              </span>
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Dữ liệu tổng hợp thực tế từ các phiếu xuất kho và luân chuyển hàng hóa
          </span>
        </div>

        {/* 4 Cards Thống Kê */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Số phiếu xuất</span>
              <FileText className="w-4 h-4 text-[#248277]" />
            </div>
            <div className="text-xl font-black text-slate-900">{statsTotalTickets} phiếu</div>
            <span className="text-[10px] text-slate-400">Đã điều phối trong kỳ</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Mỹ phẩm đã xuất</span>
              <PackageCheck className="w-4 h-4 text-[#358F80]" />
            </div>
            <div className="text-xl font-black text-[#248277]">{statsTotalQuantity.toLocaleString('vi-VN')} ĐVT</div>
            <span className="text-[10px] text-slate-400">Đã giảm trừ tồn kho</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Tổng giá trị xuất</span>
              <DollarSign className="w-4 h-4 text-[#036666]" />
            </div>
            <div className="text-xl font-black text-[#036666]">{formatVND(statsTotalAmount)}</div>
            <span className="text-[10px] text-slate-400">Doanh thu & luân chuyển</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-[#BDEFD4] shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Điểm kho xuất</span>
              <Building className="w-4 h-4 text-[#248277]" />
            </div>
            <div className="text-xl font-black text-[#036666]">{branchStatsList.length} điểm kho</div>
            <span className="text-[10px] text-slate-400">Phát sinh xuất hàng</span>
          </div>
        </div>

        {/* Phân bổ theo loại hình xuất kho & điểm kho */}
        {exportTypeStatsList.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
            {/* Cơ cấu theo loại hình xuất */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-xs">
              <span className="font-bold text-slate-700 block mb-2">
                Phân bổ theo loại hình xuất kho trong kỳ:
              </span>
              <div className="space-y-2">
                {exportTypeStatsList.map((item) => (
                  <div key={item.key} className={`p-2.5 rounded-xl border flex items-center justify-between ${item.bg}`}>
                    <div className="truncate mr-2">
                      <p className="font-bold text-slate-800 truncate">{item.name}</p>
                      <span className="text-[10px] text-slate-500">{item.count} phiếu • {item.quantity.toLocaleString('vi-VN')} sản phẩm</span>
                    </div>
                    <span className={`font-black text-xs shrink-0 ${item.color}`}>{formatVND(item.total)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Phân bổ theo điểm kho xuất */}
            <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-xs">
              <span className="font-bold text-slate-700 block mb-2">
                Phân bổ giá trị theo kho xuất hàng:
              </span>
              <div className="space-y-2">
                {branchStatsList.map((b, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="truncate mr-2">
                      <p className="font-bold text-slate-800 truncate">{b.name}</p>
                      <span className="text-[10px] text-slate-400">{b.count} phiếu • {b.quantity.toLocaleString('vi-VN')} SP</span>
                    </div>
                    <span className="font-black text-[#036666] shrink-0">{formatVND(b.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BẢNG LƯU TRỮ LỊCH SỬ PHIẾU XUẤT KHO */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#248277]" />
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wide">
              Lịch sử các phiếu xuất kho ({filteredTickets.length})
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Click icon máy in để in phiếu xuất chuẩn mẫu hoặc xem chi tiết phân bổ lô hàng FEFO
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 whitespace-nowrap">Mã Phiếu</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Thời gian xuất</th>
                <th className="py-3.5 px-3 min-w-[120px] whitespace-nowrap">Loại xuất</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Kho xuất</th>
                <th className="py-3.5 px-3 whitespace-nowrap">Người lập</th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Tổng SL</th>
                <th className="py-3.5 px-3 text-right whitespace-nowrap">Tổng tiền</th>
                <th className="py-3.5 px-3 text-center whitespace-nowrap">Trạng thái</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Đang tải danh sách phiếu xuất kho...
                  </td>
                </tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Không có phiếu xuất kho nào phù hợp với bộ lọc này
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => {
                  let typeLabel = 'Bán hàng';
                  let typeBg = 'bg-[#E8F8F0] text-[#036666] border-[#BDEFD4]';
                  let dotBg = 'bg-[#248277]';
                  if (t.exportType === 'TRANSFER') {
                    typeLabel = 'Chuyển kho';
                    typeBg = 'bg-purple-50 text-purple-700 border-purple-200';
                    dotBg = 'bg-purple-500';
                  } else if (t.exportType === 'DISPOSAL') {
                    typeLabel = 'Xuất hủy';
                    typeBg = 'bg-rose-50 text-rose-700 border-rose-200';
                    dotBg = 'bg-rose-500';
                  } else if (t.exportType === 'RETURN_SUPPLIER') {
                    typeLabel = 'Trả NCC';
                    typeBg = 'bg-amber-50 text-amber-700 border-amber-200';
                    dotBg = 'bg-amber-500';
                  }

                  return (
                    <tr key={t.receiptId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        #{t.receiptId}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                        {new Date(t.receiptDate).toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${typeBg} whitespace-nowrap shadow-2xs`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${dotBg} shrink-0`}></span>
                          <span>{typeLabel}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 font-medium whitespace-nowrap">
                        {t.exportType === 'TRANSFER' && t.targetBranchName ? (
                          <div>
                            <span className="font-semibold text-slate-800">{t.branchName}</span>
                            <div className="text-[10px] text-purple-700 font-bold flex items-center gap-1 mt-0.5">
                              <span>➔ Nhận: {t.targetBranchName}</span>
                            </div>
                          </div>
                        ) : (
                          t.branchName
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {t.employeeName || 'Nhân viên'}
                      </td>
                      <td className="py-3.5 px-3 text-center font-bold text-slate-900">
                        {t.totalQuantity || (t.details?.reduce((s, d) => s + (d.quantity || 0), 0) || 0)}
                      </td>
                      <td className="py-3.5 px-3 text-right font-black text-[#036666] text-sm">
                        {formatVND(t.totalAmount)}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#E8F8F0] text-[#036666] border border-[#BDEFD4]">
                          {t.status === 'COMPLETED' ? 'Hoàn thành' : (t.status || 'Hoàn thành')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedTicket(t)}
                            title="Xem chi tiết dòng hàng"
                            className="p-1.5 text-slate-400 hover:text-[#248277] hover:bg-[#E8F8F0] rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onSelectTicketForPrint(t, 'EXPORT')}
                            title="In phiếu xuất kho"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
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

      {/* Modal View Details */}
      <Modal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        title={`Chi Tiết Phiếu Xuất #${selectedTicket?.receiptId}`}
        subtitle={`Mục đích xuất: ${selectedTicket?.exportType === 'TRANSFER' ? 'Luân chuyển chi nhánh' : selectedTicket?.exportType === 'DISPOSAL' ? 'Xuất hủy' : 'Trả nhà cung cấp'}`}
        maxWidth="max-w-3xl"
      >
        {selectedTicket && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <p><strong>Ngày xuất:</strong> {new Date(selectedTicket.receiptDate).toLocaleString('vi-VN')}</p>
                <p><strong>Kho xuất:</strong> {selectedTicket.branchName}</p>
                {selectedTicket.exportType === 'TRANSFER' && selectedTicket.targetBranchName && (
                  <p className="text-purple-700 font-bold mt-0.5"><strong>Chi nhánh đích:</strong> {selectedTicket.targetBranchName}</p>
                )}
              </div>
              <div>
                <p><strong>Người lập:</strong> {selectedTicket.employeeName}</p>
                <p><strong>Ghi chú:</strong> {selectedTicket.notes || 'Không'}</p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Sản phẩm</th>
                    <th className="py-2 px-2 text-center">Số lô</th>
                    <th className="py-2 px-2 text-center">NSX</th>
                    <th className="py-2 px-2 text-center">HSD (FEFO)</th>
                    <th className="py-2 px-2 text-center">Số lượng</th>
                    <th className="py-2 px-3 text-right">Đơn giá vốn</th>
                    <th className="py-2 px-3 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedTicket.details?.map((d, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{d.productName}</td>
                      <td className="py-2.5 px-2 text-center font-mono font-medium text-slate-700">{d.batchCode || 'N/A'}</td>
                      <td className="py-2.5 px-2 text-center text-slate-600">{d.manufactureDate || 'N/A'}</td>
                      <td className="py-2.5 px-2 text-center font-medium text-amber-700">{d.expiryDate || 'N/A'}</td>
                      <td className="py-2.5 px-2 text-center font-bold text-slate-900">{d.quantity}</td>
                      <td className="py-2.5 px-3 text-right">{formatVND(d.unitPrice)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-[#036666]">{formatVND(d.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold border-t border-slate-200">
                    <td colSpan="6" className="py-2.5 px-3 text-right uppercase">Tổng cộng:</td>
                    <td className="py-2.5 px-3 text-right text-[#036666] font-black text-sm">{formatVND(selectedTicket.totalAmount)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  const t = selectedTicket;
                  const exportTypeLabel = t.exportType === 'TRANSFER'
                    ? 'Luan chuyen chi nhanh'
                    : t.exportType === 'DISPOSAL'
                    ? 'Xuat huy lo'
                    : 'Tra nha cung cap';
                  const rows = [
                    ['CHI TIET PHIEU XUAT KHO MY PHAM'],
                    ['Ma Phieu', `#PX-${t.receiptId}`],
                    ['Ngay Lap Phieu', t.receiptDate ? new Date(t.receiptDate).toLocaleString('vi-VN') : ''],
                    ['Kho Xuat', t.branchName || ''],
                    ['Muc Dich Xuat', exportTypeLabel],
                    ['Chi Nhanh Dich', t.targetBranchName || 'N/A'],
                    ['Nguoi Lap Phieu', t.employeeName || ''],
                    ['Ghi Chu', t.notes || 'Khong co'],
                    [],
                    ['STT', 'San Pham My Pham', 'So Lo (Lot)', 'Ngay SX (MFG)', 'Han Dung (EXP)', 'So Luong', 'Don Gia Von (VND)', 'Thanh Tien (VND)'],
                    ...(t.details || []).map((d, idx) => [
                      idx + 1,
                      d.productName || '',
                      d.batchCode || '',
                      d.manufactureDate || '',
                      d.expiryDate || '',
                      d.quantity || 0,
                      d.unitPrice || 0,
                      d.subtotal || 0
                    ]),
                    [],
                    ['', '', '', '', '', '', 'TONG GIA TRI PHIEU XUAT:', t.totalAmount || 0]
                  ];
                  const csvContent = rows
                    .map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
                    .join('\n');
                  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', `Chi_Tiet_Phieu_Xuat_PX_${t.receiptId}.csv`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#248277]" />
                <span>Lưu File Chi Tiết (.CSV)</span>
              </button>
              <button
                onClick={() => {
                  const t = selectedTicket;
                  setSelectedTicket(null);
                  onSelectTicketForPrint(t, 'EXPORT');
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>In Phiếu Xuất</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Create Export Ticket */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Lập Phiếu Xuất Kho Mỹ Phẩm"
        subtitle="Xuất luân chuyển theo FEFO, xuất hủy chỉ dành cho hàng quá hạn, hàng hỏng xuất trả nhà cung cấp"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kho xuất hàng *</label>
              <CustomSelect
                value={branchId}
                onChange={(val) => setBranchId(val)}
                options={branches
                  .filter((b) => b.isActive !== false)
                  .map((b) => ({ value: b.branchId, label: b.branchName }))}
                placeholder="-- Chọn kho xuất --"
                required={true}
                rounded="rounded-2xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mục đích xuất *</label>
              <CustomSelect
                value={exportType}
                onChange={(val) => {
                  setExportType(val);
                  // Reset batchId về Tự động phân bổ cho đúng loại hình xuất (còn hạn vs quá hạn)
                  setDetails(prev => prev.map(d => ({ ...d, batchId: '' })));
                }}
                options={[
                  { value: 'TRANSFER', label: '🔄 Xuất luân chuyển chi nhánh' },
                  { value: 'DISPOSAL', label: '⚠️ Xuất hủy lô (Cận date / Quá hạn)' },
                  { value: 'RETURN_SUPPLIER', label: '📦 Xuất trả NCC (Hàng hỏng / lỗi)' }
                ]}
                placeholder="-- Mục đích xuất --"
                required={true}
                rounded="rounded-2xl"
              />
            </div>

            {exportType === 'TRANSFER' ? (
              <div>
                <label className="block text-xs font-bold text-purple-800 mb-1">Chi nhánh nhận hàng *</label>
                <CustomSelect
                  value={targetBranchId}
                  onChange={(val) => setTargetBranchId(val)}
                  options={branches
                    .filter((b) => b.isActive !== false && Number(b.branchId) !== Number(branchId))
                    .map((b) => ({ value: b.branchId, label: b.branchName }))}
                  placeholder="-- Chọn chi nhánh nhận --"
                  required={true}
                  rounded="rounded-2xl"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {exportType === 'DISPOSAL' ? 'Lý do xuất hủy (Hàng quá hạn)' : 'Lý do xuất trả NCC (Hàng hỏng / lỗi)'}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={exportType === 'DISPOSAL' ? 'Ghi chú xuất hủy lô hàng quá hạn' : 'Ghi chú tình trạng hàng hỏng trả lại NCC'}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
                />
              </div>
            )}
          </div>

          {exportType === 'TRANSFER' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Ghi chú điều phối luân chuyển</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Nhập ghi chú điều phối luân chuyển"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
              />
            </div>
          )}

          {/* Product Lines */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Dòng mỹ phẩm xuất kho ({details.length})
              </label>
              <button
                type="button"
                onClick={addLine}
                className="text-xs font-bold text-[#248277] hover:text-[#036666] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm dòng sản phẩm</span>
              </button>
            </div>

            <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
              {details.map((line, idx) => {
                const prod = products.find(p => p.productId === Number(line.productId));
                const allProdBatches = batches.filter(b => Number(b.productId) === Number(line.productId) && (Number(b.quantity) || 0) > 0);
                const availableBatches = getValidBatchesForProduct(line.productId, exportType, batches);

                const selectedBatch = availableBatches.find(b => String(b.batchId) === String(line.batchId));
                // Tính lượng tồn của lô này đã bị các dòng phía trên trong cùng phiếu lấy mất
                const usedInOtherLines = selectedBatch
                  ? details.reduce((sum, other, oIdx) => {
                      if (oIdx === idx) return sum;
                      if (String(other.batchId) === String(selectedBatch.batchId)) {
                        return sum + (Number(other.quantity) || 0);
                      }
                      return sum;
                    }, 0)
                  : 0;
                const remainingBatchQty = selectedBatch
                  ? Math.max(0, (Number(selectedBatch.quantity) || 0) - usedInOtherLines)
                  : 0;
                const isBatchOverQty = selectedBatch && Number(line.quantity) > remainingBatchQty;

                // Hàm tính tồn kho tạm còn lại của 1 lô cho dòng idx (trừ đi số lượng đã chọn ở các dòng khác trên cùng phiếu)
                const getBatchTempAvailForLine = (b) => {
                  const usedOther = details.reduce((sum, other, oIdx) => {
                    if (oIdx === idx) return sum;
                    if (String(other.batchId) === String(b.batchId)) {
                      return sum + (Number(other.quantity) || 0);
                    }
                    return sum;
                  }, 0);
                  return Math.max(0, (Number(b.quantity) || 0) - usedOther);
                };

                // Tổng số lượng sản phẩm này đã chọn ở các dòng khác
                const prodUsedInOtherLines = details.reduce((sum, other, oIdx) => {
                  if (oIdx === idx) return sum;
                  if (Number(other.productId) === Number(line.productId)) {
                    return sum + (Number(other.quantity) || 0);
                  }
                  return sum;
                }, 0);
                const totalValidProdQty = availableBatches.reduce((s, b) => s + (Number(b.quantity) || 0), 0);
                const prodTempRemaining = Math.max(0, totalValidProdQty - prodUsedInOtherLines);

                return (
                  <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-12 gap-2.5 items-end text-xs">
                    {/* Product */}
                    <div className="col-span-12 sm:col-span-4">
                      <div className="flex items-center justify-between mb-1 gap-1">
                        <label className="block text-[11px] font-semibold text-slate-600 truncate whitespace-nowrap">
                          Sản phẩm mỹ phẩm *
                        </label>
                        {prod && (
                          <span className="text-[10px] font-bold text-[#036666] bg-[#E8F8F0] px-1.5 py-0.2 rounded border border-[#BDEFD4] shrink-0">
                            Tồn lô: {prodTempRemaining} {prod.unit || ''} ({availableBatches.length} lô)
                          </span>
                        )}
                      </div>
                      {(() => {
                        // Hiển thị TẤT CẢ sản phẩm đang kinh doanh còn hàng trong tồn kho (hoặc đang được chọn ở dòng này)
                        // Không ẩn sản phẩm chỉ vì thương hiệu chưa khai báo trong danh sách brands
                        const exportableProducts = products
                          .filter(p => {
                            if (p.status === 'INACTIVE' || p.status === 'DISCONTINUED') return false;
                            const pValidBatches = getValidBatchesForProduct(p.productId, exportType, batches);
                            const pValidTotal = pValidBatches.reduce((s, b) => s + (Number(b.quantity) || 0), 0);
                            return pValidTotal > 0 || Number(line.productId) === Number(p.productId);
                          })
                          .sort((a, b) => (Number(b.stockQuantity) || 0) - (Number(a.stockQuantity) || 0));

                        return (
                          <CustomSelect
                            value={line.productId}
                            onChange={(val) => updateLine(idx, 'productId', val)}
                            options={exportableProducts.map((p) => {
                              const pUsedOther = details.reduce((s, o, oIdx) => {
                                if (oIdx === idx) return s;
                                return Number(o.productId) === Number(p.productId) ? s + (Number(o.quantity) || 0) : s;
                              }, 0);
                              const pValidBatches = getValidBatchesForProduct(p.productId, exportType, batches);
                              const pValidTotal = pValidBatches.reduce((s, b) => s + (Number(b.quantity) || 0), 0);
                              const pTempLeft = Math.max(0, pValidTotal - pUsedOther);
                              const isOutTemp = pValidTotal > 0 && pTempLeft <= 0 && Number(line.productId) !== Number(p.productId);
                              const batchBreakdown = pValidBatches.length > 0
                                ? pValidBatches.map(b => `${b.batchCode}: ${b.quantity}`).join(', ')
                                : '0 lô';
                              return {
                                value: p.productId,
                                label: `[${p.sku}] - ${p.productName}`,
                                badge: `Tồn lô: ${pTempLeft} ${p.unit || ''}`,
                                sublabel: pUsedOther > 0
                                  ? `Tồn lô còn: ${pTempLeft}/${pValidTotal} ${p.unit || ''} (${batchBreakdown}) • Giá vốn: ${formatVND(p.importPrice)}`
                                  : `Tồn lô: ${pValidTotal} ${p.unit || ''} (${batchBreakdown}) • Giá vốn: ${formatVND(p.importPrice)}`,
                                disabled: isOutTemp
                              };
                            })}
                            placeholder="-- Chọn hoặc tìm sản phẩm còn tồn kho --"
                            rounded="rounded-xl"
                            buttonClassName="h-[38px] !py-0 px-3"
                            searchable={true}
                          />
                        );
                      })()}
                    </div>

                    {/* Batch Selection */}
                    <div className="col-span-12 sm:col-span-3">
                      <div className="flex items-center justify-between mb-1 gap-1">
                        <label className="block text-[11px] font-semibold text-slate-600 truncate whitespace-nowrap">
                          {exportType === 'DISPOSAL' ? 'Lô xuất hủy (Cận date/Quá hạn) *' : 'Lô xuất (Còn hạn an toàn) *'}
                        </label>
                        {selectedBatch && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200 shrink-0">
                            Tồn lô này: {remainingBatchQty} {prod?.unit || ''}
                          </span>
                        )}
                      </div>
                      <CustomSelect
                        value={line.batchId}
                        onChange={(val) => updateLine(idx, 'batchId', val)}
                        options={[
                          {
                            value: '',
                            label: exportType === 'DISPOSAL'
                              ? `Tự động lấy lô cận date / quá hạn (Tồn lô: ${prodTempRemaining} ${prod?.unit || ''})`
                              : `Tự động phân bổ FEFO (Tồn lô: ${prodTempRemaining} ${prod?.unit || ''})`,
                            sublabel: availableBatches.length > 0
                              ? `Các lô khả dụng (${availableBatches.length} lô): ${availableBatches.map(b => `${b.batchCode} (${getBatchTempAvailForLine(b)})`).join(' • ')}`
                              : 'Không có lô khả dụng'
                          },
                          ...availableBatches.map(b => {
                            const tempLeft = getBatchTempAvailForLine(b);
                            const usedOther = Math.max(0, (Number(b.quantity) || 0) - tempLeft);
                            const isDepletedInOtherLine = tempLeft <= 0;
                            return {
                              value: b.batchId,
                              label: isDepletedInOtherLine
                                ? `${b.batchCode} (Đã chọn hết ${b.quantity} ${prod?.unit || ''} ở dòng trên)`
                                : usedOther > 0
                                ? `${b.batchCode} (Tồn lô còn: ${tempLeft}/${b.quantity} ${prod?.unit || ''})`
                                : `${b.batchCode} (Tồn lô: ${b.quantity} ${prod?.unit || ''})`,
                              sublabel: isDepletedInOtherLine
                                ? `HSD: ${b.expiryDate} • Đã phân bổ hết trên phiếu này`
                                : `HSD: ${b.expiryDate} (${getBatchDaysUntilExpiry(b) < 0 ? `Quá hạn ${Math.abs(getBatchDaysUntilExpiry(b))} ngày` : `Còn ${getBatchDaysUntilExpiry(b)} ngày`}) • Tồn lô: ${tempLeft} ${prod?.unit || ''}`,
                              disabled: isDepletedInOtherLine
                            };
                          })
                        ]}
                        placeholder="Chọn lô xuất..."
                        rounded="rounded-xl"
                        buttonClassName="h-[38px] !py-0 px-3"
                      />
                    </div>

                    {/* Quantity */}
                    <div className="col-span-4 sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Số lượng xuất *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={line.quantity}
                        onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                        className={`w-full h-[38px] px-2 rounded-xl bg-white border text-center font-bold text-xs ${
                          (prod && prod.stockQuantity < line.quantity) || isBatchOverQty
                            ? 'border-rose-400 bg-rose-50 text-rose-700'
                            : 'border-slate-200 focus:border-[#248277]'
                        }`}
                      />
                    </div>

                    {/* Unit Price & Delete Line */}
                    <div className="col-span-8 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Đơn giá vốn xuất
                      </label>
                      <div className="flex items-center gap-1.5">
                        <div className="h-[38px] flex-1 min-w-0 px-3 rounded-xl bg-slate-100 border border-slate-200 font-mono font-bold text-slate-700 flex items-center justify-end text-xs">
                          {formatVND(line.unitPrice)}
                        </div>
                        <button
                          type="button"
                          disabled={details.length <= 1}
                          onClick={() => removeLine(idx)}
                          className="h-[38px] w-[34px] shrink-0 flex items-center justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30 rounded-xl hover:bg-rose-50 cursor-pointer transition-colors"
                          title="Xóa dòng này"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Tự động cảnh báo & nút tách dòng khi số lượng xuất > tồn kho khả dụng còn lại của lô */}
                    {isBatchOverQty && (
                      <div className="col-span-12 mt-1 p-2 bg-amber-50 border border-amber-300 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900 animate-in fade-in">
                        <div className="flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            {usedInOtherLines > 0
                              ? `Lô ${selectedBatch.batchCode} (tổng tồn: ${selectedBatch.quantity}) đã phân bổ ${usedInOtherLines} ở dòng khác, chỉ còn lại ${remainingBatchQty} ${prod?.unit || 'ĐVT'} (yêu cầu dòng này: ${line.quantity}).`
                              : `Lô ${selectedBatch.batchCode} chỉ còn tồn ${selectedBatch.quantity} ${prod?.unit || 'sản phẩm'} (yêu cầu xuất: ${line.quantity}).`}
                          </span>
                        </div>
                        {remainingBatchQty > 0 && (
                          <button
                            type="button"
                            onClick={() => handleSplitBatchLine(idx, { ...selectedBatch, quantity: remainingBatchQty })}
                            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-2xs transition-all cursor-pointer shrink-0 text-[11px]"
                          >
                            Tách dòng xuất kho
                          </button>
                        )}
                      </div>
                    )}

                    {exportType !== 'DISPOSAL' && allProdBatches.length > 0 && availableBatches.length === 0 && (
                      <div className="col-span-12 p-2 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-700 font-semibold flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>Toàn bộ các lô của sản phẩm này đang cận date hoặc đã hết hạn. Hàng cận date không cho phép xuất kho, chỉ được phép chọn Xuất hủy lô!</span>
                      </div>
                    )}

                    {exportType === 'DISPOSAL' && availableBatches.length === 0 && (
                      <div className="col-span-12 p-2 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 font-semibold flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Sản phẩm này hiện không có lô hàng nào cận date hoặc quá hạn sử dụng để xuất hủy.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Total Bar */}
          <div className="flex items-center justify-between p-4 bg-[#F0FAF5] rounded-2xl border border-[#BDEFD4]">
            <div>
              <span className="text-xs font-bold text-[#036666] uppercase">Tổng giá trị phiếu xuất:</span>
            </div>
            <div className="text-xl font-black text-[#036666]">
              {formatVND(calculateTotal())}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#248277] to-[#14746F] hover:from-[#14746F] hover:to-[#036666] text-white text-xs font-bold shadow-md shadow-[#248277]/20 transition-all cursor-pointer"
            >
              {saving ? 'Đang tạo phiếu...' : 'Xác Nhận Xuất Kho'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
