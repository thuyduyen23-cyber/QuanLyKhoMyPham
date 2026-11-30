import React, { useState, useEffect } from 'react';
import {
  ArrowDownToLine,
  Plus,
  Search,
  Eye,
  Printer,
  Trash,
  Building,
  Calendar,
  Filter,
  BarChart3,
  TrendingUp,
  PackageCheck,
  DollarSign,
  CheckCircle2,
  FileText,
  Clock,
  Download
} from 'lucide-react';
import { warehouseService } from '../services/warehouseService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import CustomSelect from '../components/CustomSelect';
import CustomDatePicker from '../components/CustomDatePicker';

export default function ImportTicketsView({ onSelectTicketForPrint }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [batches, setBatches] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters: Tháng & Năm (Tiêu chí B4)
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState('ALL'); // ALL, 1..12
  const [selectedYear, setSelectedYear] = useState(String(currentYear)); // ALL, 2024, 2025, 2026, 2027
  const [selectedSupplier, setSelectedSupplier] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal Create Ticket
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [supplierId, setSupplierId] = useState('');
  const [notes, setNotes] = useState('');
  const [modalBrandFilter, setModalBrandFilter] = useState('ALL');
  const [modalCategoryFilter, setModalCategoryFilter] = useState('');

  // Kiểm tra sản phẩm có thuộc Nhà cung cấp đang chọn không
  const isProductOfSupplier = (p, targetSupId, brandList = brands) => {
    if (!targetSupId) return false;
    const supIdNum = Number(targetSupId);
    if (p.supplierId && Number(p.supplierId) === supIdNum) return true;
    const supBrandNames = new Set(
      (brandList || [])
        .filter(b => Number(b.supplierId) === supIdNum)
        .map(b => (b.brandName || '').trim().toLowerCase())
    );
    const pBrand = (p.brand || '').trim().toLowerCase();
    if (pBrand && supBrandNames.has(pBrand)) return true;
    // Fallback ánh xạ thương hiệu chuẩn theo nhà phân phối nếu thương hiệu chưa gắn supplierId
    if (!p.supplierId && pBrand) {
      if (supIdNum === 1 && (pBrand.includes('la roche') || pBrand.includes('cerave') || pBrand.includes('bioderma') || pBrand.includes('avene'))) return true;
      if (supIdNum === 2 && (pBrand.includes('shiseido') || pBrand.includes('anessa') || pBrand.includes('chanel'))) return true;
      if (supIdNum === 3 && (pBrand.includes('innisfree') || pBrand.includes('laneige') || pBrand.includes('m.a.c') || pBrand.includes('mac') || pBrand.includes('estée') || pBrand.includes('estee'))) return true;
      if (supIdNum === 4 && (pBrand.includes('cocoon') || pBrand.includes('simple'))) return true;
    }
    return false;
  };

  // Kiểm tra sản phẩm có thuộc Ngành hàng / Danh mục đang chọn không (bao gồm cả danh mục con nếu chọn Ngành hàng cấp 1)
  const isProductInSelectedCategory = (p, targetCatId, catList = categories) => {
    if (!targetCatId || targetCatId === 'ALL') return false;
    const idNum = Number(targetCatId);
    if (Number(p.categoryId) === idNum || Number(p.parentCategoryId) === idNum) return true;
    const subCatIds = (catList || [])
      .filter(sc => sc.parentId != null && Number(sc.parentId) === idNum)
      .map(sc => Number(sc.categoryId));
    return subCatIds.includes(Number(p.categoryId));
  };

  // Lọc danh sách sản phẩm thỏa mãn ĐỒNG THỜI cả Nhà cung cấp + Ngành hàng (+ Thương hiệu nếu có lọc)
  const getStrictAvailableProducts = (supId = supplierId, catId = modalCategoryFilter, brandFilter = modalBrandFilter) => {
    if (!supId || !catId || catId === 'ALL') return [];
    return products.filter(p => {
      if (p.status === 'INACTIVE' || p.status === 'DISCONTINUED') return false;
      if (!isProductOfSupplier(p, supId)) return false;
      if (!isProductInSelectedCategory(p, catId)) return false;
      if (brandFilter && brandFilter !== 'ALL' && (p.brand || '').toLowerCase() !== brandFilter.toLowerCase()) return false;
      return true;
    });
  };

  const getTodayLocalStr = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getOneYearAgoLocalStr = () => {
    const now = new Date();
    const yyyy = now.getFullYear() - 1;
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const addThreeYears = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10) + 3;
      return `${y}-${parts[1]}-${parts[2]}`;
    }
    const d = new Date(dateStr);
    d.setFullYear(d.getFullYear() + 3);
    return d.toISOString().split('T')[0];
  };

  const getUsedBatchCodes = (batchList = batches, ticketList = tickets, extraLines = []) => {
    return warehouseService.getAllUsedBatchCodes(batchList, ticketList, extraLines);
  };

  const generateNextBatchCode = (batchList = batches, ticketList = tickets, extraLines = []) => {
    return warehouseService.generateUniqueBatchCode(batchList, ticketList, extraLines);
  };

  const [details, setDetails] = useState([
    {
      productId: '',
      batchCode: 'LOT-' + new Date().getFullYear() + '-01',
      manufactureDate: '',
      minExpiryDate: '',
      expiryDate: '',
      quantity: 50,
      unitPrice: 680000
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

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, sRes, pRes, cRes, bRes, brRes] = await Promise.all([
        warehouseService.getImportTickets(),
        warehouseService.getSuppliers(),
        warehouseService.getProducts(),
        warehouseService.getCategories(),
        warehouseService.getBatches(),
        warehouseService.getBrands()
      ]);
      const loadedTickets = tRes.tickets || [];
      const loadedSuppliers = sRes.suppliers || [];
      const loadedProducts = pRes.products || [];
      const loadedCategories = cRes.categories || [];
      const loadedBatches = bRes.batches || [];
      const loadedBrands = brRes.brands || [];

      setTickets(loadedTickets);
      setSuppliers(loadedSuppliers);
      setProducts(loadedProducts);
      setCategories(loadedCategories);
      setBatches(loadedBatches);
      setBrands(loadedBrands);

      const activeSuppliers = loadedSuppliers.filter(s => s.isActive !== false);
      const activeProducts = loadedProducts.filter(p => p.status !== 'INACTIVE' && p.status !== 'DISCONTINUED');
      if (activeSuppliers.length > 0) setSupplierId(activeSuppliers[0].id);
      if (activeProducts.length > 0) {
        const nextCode = generateNextBatchCode(loadedBatches, loadedTickets, []);
        setDetails([
          {
            productId: activeProducts[0].productId,
            batchCode: nextCode,
            manufactureDate: '',
            minExpiryDate: '',
            expiryDate: '',
            quantity: 50,
            unitPrice: activeProducts[0].importPrice || 100000
          }
        ]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setErrorMsg('');
    setNotes('');
    setSupplierId('');
    setModalBrandFilter('ALL');
    setModalCategoryFilter('');
    const nextCode = generateNextBatchCode(batches, tickets, []);
    setDetails([
      {
        productId: '',
        batchCode: nextCode,
        manufactureDate: '',
        minExpiryDate: '',
        expiryDate: '',
        quantity: 50,
        unitPrice: 100000
      }
    ]);
    setIsModalOpen(true);
  };

  const addLine = () => {
    if (!supplierId || !modalCategoryFilter) {
      setErrorMsg('Vui lòng chọn đầy đủ 1. Nhà cung cấp và 2. Ngành hàng / Danh mục trước khi thêm dòng sản phẩm nhập kho!');
      return;
    }
    const available = getStrictAvailableProducts(supplierId, modalCategoryFilter, modalBrandFilter);
    const firstProd = available.length > 0 ? available[0] : null;
    const nextCode = generateNextBatchCode(batches, tickets, details);

    setDetails([
      ...details,
      {
        productId: firstProd ? firstProd.productId : '',
        batchCode: nextCode,
        manufactureDate: '',
        minExpiryDate: '',
        expiryDate: '',
        quantity: 20,
        unitPrice: firstProd ? firstProd.importPrice || 100000 : 100000
      }
    ]);
  };

  const removeLine = (index) => {
    if (details.length <= 1) return;
    setDetails(details.filter((_, idx) => idx !== index));
  };

  const updateLine = (index, field, value) => {
    const next = [...details];
    if (field === 'manufactureDate' && value) {
      const todayStr = getTodayLocalStr();
      const oneYearAgoStr = getOneYearAgoLocalStr();
      if (value > todayStr) {
        setErrorMsg(`Dòng ${index + 1}: Ngày sản xuất không được lớn hơn ngày hiện tại (${todayStr})!`);
        return;
      }
      if (value < oneYearAgoStr) {
        setErrorMsg(`Dòng ${index + 1}: Chỉ cho phép nhập sản phẩm có ngày sản xuất trong vòng 1 năm gần đây (từ ${oneYearAgoStr} đến ${todayStr})!`);
        return;
      }
    }
    next[index][field] = value;
    if (field === 'productId') {
      const p = products.find(item => item.productId === Number(value));
      if (p) {
        next[index].unitPrice = p.importPrice || 0;
      }
      const otherLines = next.filter((_, idx) => idx !== index);
      const used = getUsedBatchCodes(batches, tickets, otherLines);
      const curCode = (next[index].batchCode || '').trim().toUpperCase();
      if (!curCode || used.has(curCode)) {
        next[index].batchCode = generateNextBatchCode(batches, tickets, otherLines);
      }
    }
    if (field === 'manufactureDate') {
      if (value) {
        const minExp = addThreeYears(value);
        next[index].minExpiryDate = minExp;
        if (next[index].expiryDate && next[index].expiryDate < minExp) {
          next[index].expiryDate = minExp;
        }
      } else {
        next[index].minExpiryDate = '';
        next[index].expiryDate = '';
      }
    }
    setDetails(next);
  };

  const calculateTotal = () => {
    return details.reduce((sum, d) => sum + (Number(d.quantity) || 0) * (Number(d.unitPrice) || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSuccessNotice('');
    try {
      if (!supplierId) {
        throw new Error('Vui lòng chọn 1. Nhà cung cấp trước khi lập phiếu nhập kho!');
      }
      if (!modalCategoryFilter || modalCategoryFilter === 'ALL') {
        throw new Error('Vui lòng chọn 2. Ngành hàng / Danh mục sản phẩm trước khi lập phiếu nhập kho!');
      }
      if (!details || details.length === 0) {
        throw new Error('Phiếu nhập kho phải có ít nhất 1 dòng sản phẩm!');
      }

      const todayStr = getTodayLocalStr();
      const oneYearAgoStr = getOneYearAgoLocalStr();
      const existingCodes = getUsedBatchCodes(batches, tickets, []);
      const seenInTicket = new Set();

      for (let i = 0; i < details.length; i++) {
        const d = details[i];
        if (!d.productId) {
          throw new Error(`Dòng ${i + 1}: Vui lòng chọn Sản phẩm mỹ phẩm thuộc Nhà cung cấp và Ngành hàng đã chọn!`);
        }
        const selectedProd = products.find(p => Number(p.productId) === Number(d.productId));
        if (selectedProd) {
          if (!isProductOfSupplier(selectedProd, supplierId)) {
            throw new Error(`Dòng ${i + 1}: Sản phẩm "${selectedProd.productName}" không thuộc Nhà cung cấp đã chọn!`);
          }
          if (!isProductInSelectedCategory(selectedProd, modalCategoryFilter)) {
            throw new Error(`Dòng ${i + 1}: Sản phẩm "${selectedProd.productName}" không thuộc Ngành hàng / Danh mục đã chọn!`);
          }
        }

        const code = (d.batchCode || '').trim().toUpperCase();
        if (!code) {
          throw new Error(`Dòng ${i + 1}: Vui lòng nhập Số lô sản xuất!`);
        }
        if (seenInTicket.has(code)) {
          throw new Error(`Dòng ${i + 1}: Số lô "${code}" bị trùng lặp trong cùng phiếu nhập! Mỗi dòng phải có số lô khác nhau.`);
        }
        if (existingCodes.has(code)) {
          throw new Error(`Dòng ${i + 1}: Số lô "${code}" đã được sử dụng ở lần nhập kho trước! Số lô phải khác nhau mỗi lần nhập kho.`);
        }
        seenInTicket.add(code);

        if (!d.manufactureDate) {
          throw new Error(`Dòng ${i + 1}: Vui lòng nhập đầy đủ Ngày sản xuất (NSX)!`);
        }
        if (d.manufactureDate > todayStr) {
          throw new Error(`Dòng ${i + 1}: Ngày sản xuất (${d.manufactureDate}) không được lớn hơn ngày hiện tại (${todayStr})!`);
        }
        if (d.manufactureDate < oneYearAgoStr) {
          throw new Error(`Dòng ${i + 1}: Ngày sản xuất (${d.manufactureDate}) đã quá 1 năm! Chỉ cho phép nhập sản phẩm có ngày sản xuất trong 1 năm gần đây (từ ${oneYearAgoStr} đến ${todayStr}).`);
        }
        if (!d.expiryDate) {
          throw new Error(`Dòng ${i + 1}: Vui lòng nhập đầy đủ Hạn sử dụng (HSD)!`);
        }
        const minExp = addThreeYears(d.manufactureDate);
        if (d.expiryDate < minExp) {
          throw new Error(`Dòng ${i + 1}: Hạn sử dụng (${d.expiryDate}) phải tối thiểu 3 năm kể từ Ngày sản xuất (${d.manufactureDate}). Hạn hợp lệ tối thiểu từ ngày ${minExp} trở đi!`);
        }
        if (d.quantity === '' || d.quantity === null || d.quantity === undefined || Number(d.quantity) <= 0) {
          throw new Error(`Dòng ${i + 1}: Vui lòng nhập Số lượng nhập hợp lệ (lớn hơn 0)!`);
        }
        if (d.unitPrice === '' || d.unitPrice === null || d.unitPrice === undefined || Number(d.unitPrice) <= 0) {
          throw new Error(`Dòng ${i + 1}: Vui lòng nhập Đơn giá nhập hợp lệ (lớn hơn 0)!`);
        }
        if (Number(d.unitPrice) > 10000000) {
          throw new Error(`Dòng ${i + 1}: Đơn giá 1 sản phẩm chỉ được giới hạn tối đa 10.000.000 đ (10 triệu đồng)!`);
        }
      }

      const payload = {
        supplierId: Number(supplierId),
        notes,
        details: details.map(d => ({
          productId: Number(d.productId),
          batchCode: d.batchCode.trim().toUpperCase(),
          manufactureDate: d.manufactureDate,
          expiryDate: d.expiryDate,
          quantity: Number(d.quantity),
          unitPrice: Number(d.unitPrice)
        }))
      };
      const created = await warehouseService.createImportTicket(payload, user);
      setIsModalOpen(false);
      setSuccessNotice(`Lập phiếu nhập #${created.receiptId} thành công! Số lượng hàng hóa trong kho đã được tự động cộng tăng.`);
      setTimeout(() => setSuccessNotice(''), 6000);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi lập phiếu nhập kho');
    } finally {
      setSaving(false);
    }
  };

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  // Lọc phiếu nhập theo Tháng, Năm, Nhà cung cấp, Từ khóa (Tiêu chí B4)
  const filteredTickets = tickets.filter((t) => {
    const d = new Date(t.receiptDate);
    const ticketMonth = d.getMonth() + 1; // 1..12
    const ticketYear = d.getFullYear();

    const matchMonth = selectedMonth === 'ALL' || ticketMonth === Number(selectedMonth);
    const matchYear = selectedYear === 'ALL' || ticketYear === Number(selectedYear);
    const matchSupplier = selectedSupplier === 'ALL' || String(t.supplierId) === String(selectedSupplier);

    const q = searchQuery.toLowerCase().trim();
    const matchQuery =
      !q ||
      String(t.receiptId).includes(q) ||
      t.supplierName?.toLowerCase().includes(q) ||
      t.employeeName?.toLowerCase().includes(q) ||
      t.notes?.toLowerCase().includes(q);

    return matchMonth && matchYear && matchSupplier && matchQuery;
  });

  // Thống kê lịch sử nhập kho theo tuỳ chọn Tháng, Năm (Tiêu chí B4)
  const statsTotalTickets = filteredTickets.length;
  const statsTotalAmount = filteredTickets.reduce((sum, t) => sum + (Number(t.totalAmount) || 0), 0);
  const statsTotalQuantity = filteredTickets.reduce((sum, t) => {
    const qty = t.details?.reduce((s, line) => s + (Number(line.quantity) || 0), 0) || 0;
    return sum + qty;
  }, 0);

  // Thống kê theo nhà cung cấp trong kỳ lọc
  const supplierStatsMap = {};
  filteredTickets.forEach((t) => {
    const sName = t.supplierName || 'Khác';
    if (!supplierStatsMap[sName]) {
      supplierStatsMap[sName] = { count: 0, total: 0 };
    }
    supplierStatsMap[sName].count += 1;
    supplierStatsMap[sName].total += Number(t.totalAmount) || 0;
  });
  const supplierStatsList = Object.entries(supplierStatsMap).map(([name, data]) => ({
    name,
    count: data.count,
    total: data.total
  }));

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <ArrowDownToLine className="w-6 h-6 text-emerald-600" />
            <span>Quản Trị Chứng Từ & Tiến Trình Nhập Kho</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tiếp nhận hàng hóa, theo dõi biên bản giao nhận từ đối tác và phân tích giá trị nhập theo chu kỳ kinh doanh
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all shrink-0 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Khởi Tạo Phiếu Nhập</span>
        </button>
      </div>

      {/* Thông báo cập nhật tồn kho */}
      {successNotice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-medium flex items-center gap-3 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* BỘ LỌC THỜI GIAN THÁNG / NĂM / NHÀ CUNG CẤP (Tiêu chí B4) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã phiếu (#101), nhà cung cấp, người lập, ghi chú..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Quick Select: Tháng & Năm & Nhà Cung Cấp */}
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

            {/* Chọn Nhà Cung Cấp */}
            <div className="min-w-[190px] max-w-[240px]">
              <CustomSelect
                value={selectedSupplier}
                onChange={setSelectedSupplier}
                options={[
                  { value: 'ALL', label: '🏬 Tất cả nhà cung cấp' },
                  ...suppliers
                    .filter((s) => s.isActive !== false)
                    .map((s) => ({ value: s.id, label: s.name })),
                ]}
                rounded="rounded-2xl"
                buttonClassName="py-2 px-3 bg-white border-[#BDEFD4] text-[#036666] font-medium"
                searchable={suppliers.length > 5}
              />
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI THỐNG KÊ LỊCH SỬ NHẬP KHO THEO THÁNG & NĂM (Tiêu chí B4) */}
      <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white p-5 rounded-2xl border border-emerald-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-100/70 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-sm text-slate-800">
              Thống Kê Nhập Kho{' '}
              <span className="text-emerald-700">
                {selectedMonth === 'ALL' ? 'Toàn bộ các tháng' : `Tháng ${selectedMonth}`},{' '}
                {selectedYear === 'ALL' ? 'Tất cả các năm' : `Năm ${selectedYear}`}
              </span>
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Dữ liệu tổng hợp thực tế từ các phiếu nhập đã lưu trữ
          </span>
        </div>

        {/* 4 Cards Thống Kê */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Số phiếu nhập</span>
              <FileText className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-xl font-black text-slate-900">{statsTotalTickets} phiếu</div>
            <span className="text-[10px] text-slate-400">Đã lưu trữ trong kỳ</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Số lượng mỹ phẩm</span>
              <PackageCheck className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-xl font-black text-blue-700">{statsTotalQuantity.toLocaleString('vi-VN')} ĐVT</div>
            <span className="text-[10px] text-slate-400">Đã tăng vào kho</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Tổng tiền nhập kho</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-emerald-700">{formatVND(statsTotalAmount)}</div>
            <span className="text-[10px] text-slate-400">Giá trị thanh toán</span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-forest-100/80 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Đối tác cung ứng</span>
              <Building className="w-4 h-4 text-forest-700" />
            </div>
            <div className="text-xl font-black text-forest-900">{supplierStatsList.length} nhà cung cấp</div>
            <span className="text-[10px] text-slate-400">Phát sinh giao dịch</span>
          </div>
        </div>

        {/* Phân bổ theo nhà cung cấp trong kỳ */}
        {supplierStatsList.length > 0 && (
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-xs">
            <span className="font-bold text-slate-700 block mb-2">
              Phân bổ giá trị nhập theo nhà cung ứng trong kỳ:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {supplierStatsList.map((sup, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="truncate mr-2">
                    <p className="font-bold text-slate-800 truncate">{sup.name}</p>
                    <span className="text-[10px] text-slate-400">{sup.count} phiếu nhập</span>
                  </div>
                  <span className="font-black text-emerald-700 shrink-0">{formatVND(sup.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* BẢNG LƯU TRỮ LỊCH SỬ PHIẾU NHẬP KHO */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-500" />
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wide">
              Lịch sử các phiếu nhập kho ({filteredTickets.length})
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Click icon máy in để in chứng từ chuẩn mẫu 01-VT/KHO
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Mã Phiếu</th>
                <th className="py-3.5 px-3">Thời gian nhập</th>
                <th className="py-3.5 px-3">Nhà cung cấp</th>
                <th className="py-3.5 px-3">Kho tiếp nhận</th>
                <th className="py-3.5 px-3">Người lập phiếu</th>
                <th className="py-3.5 px-3 text-right">Tổng tiền</th>
                <th className="py-3.5 px-3 text-center">Trạng thái</th>
                <th className="py-3.5 px-4 text-center">In & Xem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    Đang tải danh sách phiếu nhập kho...
                  </td>
                </tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    Không có phiếu nhập kho nào trong thời gian này
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t.receiptId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      #{t.receiptId}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 font-medium">
                      {new Date(t.receiptDate).toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-slate-800">
                      {t.supplierName}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 font-medium">
                      {t.branchName}
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">
                      {t.employeeName || 'Nhân viên'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-emerald-600 text-sm">
                      {formatVND(t.totalAmount)}
                    </td>
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                        <span>{t.status || 'Hoàn thành'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedTicket(t)}
                          title="Xem chi tiết dòng hàng"
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onSelectTicketForPrint(t, 'IMPORT')}
                          title="In phiếu nhập kho (Mẫu 01-VT/KHO)"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal View Details */}
      <Modal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        title={`Chi Tiết Phiếu Nhập Kho #${selectedTicket?.receiptId}`}
        subtitle={`Nhà cung cấp: ${selectedTicket?.supplierName}`}
        maxWidth="max-w-3xl"
      >
        {selectedTicket && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="space-y-1">
                <p><strong>Ngày nhập:</strong> {new Date(selectedTicket.receiptDate).toLocaleString('vi-VN')}</p>
                <p><strong>Kho tiếp nhận:</strong> {selectedTicket.branchName}</p>
                <p><strong>Trạng thái:</strong> <span className="text-emerald-700 font-bold">{selectedTicket.status || 'Hoàn thành'}</span></p>
              </div>
              <div className="space-y-1">
                <p><strong>Người lập phiếu:</strong> {selectedTicket.employeeName}</p>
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
                    <th className="py-2.5 px-3 text-right">Đơn giá nhập</th>
                    <th className="py-2.5 px-3 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedTicket.details?.map((d, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{d.productName}</td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-600">{d.batchCode || 'N/A'}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-600">{d.manufactureDate || 'N/A'}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-600">{d.expiryDate || 'N/A'}</td>
                      <td className="py-2.5 px-2 text-center font-black text-emerald-700">{d.quantity}</td>
                      <td className="py-2.5 px-3 text-right">{formatVND(d.unitPrice)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-600">{formatVND(d.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold border-t border-slate-200">
                    <td colSpan="6" className="py-2.5 px-3 text-right uppercase">Tổng giá trị thanh toán:</td>
                    <td className="py-2.5 px-3 text-right text-emerald-600 text-sm font-black">{formatVND(selectedTicket.totalAmount)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  const t = selectedTicket;
                  const rows = [
                    ['CHI TIET PHIEU NHAP KHO MY PHAM'],
                    ['Ma Phieu', `#PN-${t.receiptId}`],
                    ['Ngay Lap Phieu', t.receiptDate ? new Date(t.receiptDate).toLocaleString('vi-VN') : ''],
                    ['Kho Tiep Nhan', t.branchName || ''],
                    ['Nha Cung Cap', t.supplierName || ''],
                    ['Nguoi Lap Phieu', t.employeeName || ''],
                    ['Trang Thai', t.status || 'Hoan thanh'],
                    ['Ghi Chu', t.notes || 'Khong co'],
                    [],
                    ['STT', 'San Pham My Pham', 'So Lo (Lot)', 'Ngay SX (MFG)', 'Han Dung (EXP)', 'So Luong', 'Don Gia Nhap (VND)', 'Thanh Tien (VND)'],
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
                    ['', '', '', '', '', '', 'TONG GIA TRI PHIEU NHAP:', t.totalAmount || 0]
                  ];
                  const csvContent = rows
                    .map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
                    .join('\n');
                  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', `Chi_Tiet_Phieu_Nhap_PN_${t.receiptId}.csv`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#248277]" />
                <span>Lưu File Chi Tiết (.CSV)</span>
              </button>
              <button
                onClick={() => {
                  const t = selectedTicket;
                  setSelectedTicket(null);
                  onSelectTicketForPrint(t, 'IMPORT');
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-xs font-bold shadow-md shadow-[#248277]/20 transition-all active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>In Phiếu Nhập Kho (Mẫu 01-VT/KHO)</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Create Import Ticket */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Lập Phiếu Nhập Kho"
        subtitle="Nhập hàng hóa, cập nhật số lượng tồn và thông tin lô sản xuất"
        maxWidth="max-w-5xl"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* Bộ lọc liên hoàn BẮT BUỘC: 1. Nhà cung cấp -> 2. Ngành hàng / Danh mục -> 3. Thương hiệu */}
          <div className="p-3.5 bg-gradient-to-r from-[#F0FAF5] to-emerald-50 rounded-2xl border border-[#BDEFD4] space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#036666] mb-1">
                  1. Chọn Nhà cung cấp <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  value={supplierId}
                  onChange={(val) => {
                    setSupplierId(val);
                    setModalBrandFilter('ALL');
                    // Tự động chọn ngành hàng đầu tiên mà Nhà cung cấp này đang cung cấp (hoặc bắt người dùng chọn lại nếu ngành hàng cũ không có SP của NCC này)
                    const nextAvailable = getStrictAvailableProducts(val, modalCategoryFilter, 'ALL');
                    if (modalCategoryFilter && nextAvailable.length > 0) {
                      setDetails(prev => prev.map((line, idx) => ({
                        ...line,
                        productId: nextAvailable[idx % nextAvailable.length].productId,
                        unitPrice: nextAvailable[idx % nextAvailable.length].importPrice || 100000
                      })));
                    } else {
                      setDetails(prev => prev.map(line => ({ ...line, productId: '' })));
                    }
                  }}
                  options={suppliers
                    .filter((s) => s.isActive !== false)
                    .map((s) => ({ value: s.id, label: s.name, sublabel: s.supplierCode }))}
                  placeholder="-- Bắt buộc chọn Nhà cung cấp --"
                  required={true}
                  rounded="rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#036666] mb-1">
                  2. Chọn Ngành hàng / Danh mục <span className="text-rose-500">*</span>
                </label>
                {(() => {
                  // Danh sách các ngành hàng & danh mục kèm số lượng sản phẩm thuộc Nhà cung cấp đã chọn
                  const parentCats = categories.filter(c => !c.parentId);
                  const subCats = categories.filter(c => c.parentId != null);
                  const orderedCats = [];
                  parentCats.forEach(parent => {
                    const pCount = supplierId
                      ? products.filter(p => p.status !== 'INACTIVE' && isProductOfSupplier(p, supplierId) && isProductInSelectedCategory(p, parent.categoryId)).length
                      : 0;
                    orderedCats.push({
                      value: parent.categoryId,
                      label: `📂 ${parent.categoryName} (${pCount} SP của NCC)`,
                      sublabel: pCount > 0 ? `Có ${pCount} sản phẩm thuộc nhà cung cấp này` : 'Nhà cung cấp này chưa có sản phẩm thuộc ngành hàng này',
                      group: 'Ngành hàng chính (Cấp 1)',
                      disabled: Boolean(supplierId && pCount === 0)
                    });
                    subCats
                      .filter(sc => Number(sc.parentId) === Number(parent.categoryId))
                      .forEach(sc => {
                        const scCount = supplierId
                          ? products.filter(p => p.status !== 'INACTIVE' && isProductOfSupplier(p, supplierId) && isProductInSelectedCategory(p, sc.categoryId)).length
                          : 0;
                        orderedCats.push({
                          value: sc.categoryId,
                          label: `↳ ${sc.categoryName} (${scCount} SP)`,
                          sublabel: `${parent.categoryName}`,
                          group: `Danh mục thuộc: ${parent.categoryName}`,
                          disabled: Boolean(supplierId && scCount === 0)
                        });
                      });
                  });

                  return (
                    <CustomSelect
                      value={modalCategoryFilter}
                      disabled={!supplierId}
                      onChange={(val) => {
                        setModalCategoryFilter(val);
                        const nextAvailable = getStrictAvailableProducts(supplierId, val, modalBrandFilter);
                        if (nextAvailable.length > 0) {
                          setDetails(prev => prev.map((line, idx) => ({
                            ...line,
                            productId: nextAvailable[idx % nextAvailable.length].productId,
                            unitPrice: nextAvailable[idx % nextAvailable.length].importPrice || 100000
                          })));
                        } else {
                          setDetails(prev => prev.map(line => ({ ...line, productId: '' })));
                        }
                      }}
                      options={orderedCats}
                      placeholder={!supplierId ? '-- Chọn Nhà cung cấp trước --' : '-- Bắt buộc chọn Ngành hàng --'}
                      required={true}
                      rounded="rounded-xl"
                      searchable={true}
                    />
                  );
                })()}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#036666] mb-1">3. Lọc Thương hiệu của NCC</label>
                {(() => {
                  const supplierBrands = supplierId
                    ? brands.filter(b => Number(b.supplierId) === Number(supplierId))
                    : [];
                  const brandNamesFromProducts = supplierId
                    ? [...new Set(products.filter(p => p.status !== 'INACTIVE' && isProductOfSupplier(p, supplierId)).map(p => p.brand).filter(Boolean))]
                    : [];
                  const brandNames = [...new Set([...supplierBrands.map(b => b.brandName), ...brandNamesFromProducts])];
                  return (
                    <CustomSelect
                      value={modalBrandFilter}
                      disabled={!supplierId || !modalCategoryFilter}
                      onChange={(val) => {
                        setModalBrandFilter(val);
                        const nextAvailable = getStrictAvailableProducts(supplierId, modalCategoryFilter, val);
                        if (nextAvailable.length > 0) {
                          setDetails(prev => prev.map((line, idx) => ({
                            ...line,
                            productId: nextAvailable[idx % nextAvailable.length].productId,
                            unitPrice: nextAvailable[idx % nextAvailable.length].importPrice || 100000
                          })));
                        } else {
                          setDetails(prev => prev.map(line => ({ ...line, productId: '' })));
                        }
                      }}
                      options={[
                        { value: 'ALL', label: 'Tất cả thương hiệu của NCC' },
                        ...brandNames.map(b => ({ value: b, label: b }))
                      ]}
                      placeholder={!supplierId ? '-- Chọn NCC & Ngành hàng trước --' : '-- Tất cả thương hiệu --'}
                      rounded="rounded-xl"
                    />
                  );
                })()}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Ghi chú phiếu nhập</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Nhập ghi chú phiếu nhập"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
            />
          </div>

          {/* Product Lines */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Chi tiết các dòng mỹ phẩm nhập ({details.length})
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

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {details.map((line, idx) => {
                const isReadyToPickProduct = Boolean(supplierId && modalCategoryFilter && modalCategoryFilter !== 'ALL');
                const availableForLine = isReadyToPickProduct
                  ? getStrictAvailableProducts(supplierId, modalCategoryFilter, modalBrandFilter)
                  : [];

                return (
                  <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-12 gap-2.5 items-end text-xs">
                    {/* Product */}
                    <div className="col-span-12 sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Sản phẩm mỹ phẩm *
                      </label>
                      <CustomSelect
                        value={line.productId}
                        disabled={!isReadyToPickProduct || availableForLine.length === 0}
                        onChange={(val) => updateLine(idx, 'productId', val)}
                        options={availableForLine.map((p) => ({
                          value: p.productId,
                          label: p.productName,
                          sublabel: `${p.brand ? `[${p.brand}] ` : ''}Mã: ${p.sku} • Giá vốn: ${formatVND(p.importPrice)} • Tồn: ${p.stockQuantity || 0} ${p.unit || ''}`
                        }))}
                        placeholder={
                          !supplierId
                            ? '-- Chọn NCC ở mục 1 trước --'
                            : !modalCategoryFilter
                            ? '-- Chọn Ngành hàng ở mục 2 trước --'
                            : availableForLine.length === 0
                            ? '-- Không có SP khớp NCC & Ngành hàng --'
                            : '-- Chọn sản phẩm --'
                        }
                        rounded="rounded-xl"
                        buttonClassName="h-[38px] !py-0 px-3"
                        searchable={true}
                      />
                    </div>

                    {/* Batch Code */}
                    <div className="col-span-6 sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Số lô *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={line.batchCode}
                          onChange={(e) => updateLine(idx, 'batchCode', e.target.value)}
                          placeholder="Số lô sản xuất"
                          className="w-full h-[38px] pl-2.5 pr-7 rounded-xl bg-white border border-slate-200 font-mono uppercase text-xs font-bold text-[#036666] focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
                        />
                        <button
                          type="button"
                          title="Tự động sinh mã lô mới không trùng"
                          onClick={() => {
                            const otherLines = details.filter((_, i) => i !== idx);
                            const freshCode = generateNextBatchCode(batches, tickets, [...otherLines, { batchCode: line.batchCode }]);
                            updateLine(idx, 'batchCode', freshCode);
                          }}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-[#248277] hover:text-[#036666] hover:bg-[#EBF9F1] rounded-lg transition-colors cursor-pointer text-xs font-bold"
                        >
                          ↻
                        </button>
                      </div>
                    </div>

                    {/* Manufacture Date */}
                    <div className="col-span-6 sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Ngày SX (MFG) *
                      </label>
                      <CustomDatePicker
                        value={line.manufactureDate}
                        onChange={(val) => updateLine(idx, 'manufactureDate', val)}
                        minDate={getOneYearAgoLocalStr()}
                        maxDate={getTodayLocalStr()}
                        placeholder="Chọn ngày SX"
                        required={true}
                        rounded="rounded-xl"
                        buttonClassName="h-[38px] !py-0 px-2.5"
                      />
                    </div>

                    {/* Expiry Date */}
                    <div className="col-span-6 sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Hạn dùng (EXP) *
                      </label>
                      <CustomDatePicker
                        value={line.expiryDate}
                        onChange={(val) => updateLine(idx, 'expiryDate', val)}
                        placeholder={!line.manufactureDate ? "Nhập Ngày SX" : "Chọn hạn dùng"}
                        disabled={!line.manufactureDate}
                        minDate={line.minExpiryDate || (line.manufactureDate ? addThreeYears(line.manufactureDate) : undefined)}
                        required={true}
                        rounded="rounded-xl"
                        buttonClassName="h-[38px] !py-0 px-2.5"
                      />
                    </div>

                    {/* Quantity */}
                    <div className="col-span-4 sm:col-span-1">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Số lượng *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={line.quantity}
                        onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                        className="w-full h-[38px] px-2 rounded-xl bg-white border border-slate-200 font-bold text-center text-xs focus:ring-2 focus:ring-[#248277]/20 focus:border-[#248277]"
                      />
                    </div>

                    {/* Unit Price & Delete Button */}
                    <div className="col-span-8 sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1 truncate whitespace-nowrap">
                        Đơn giá (VNĐ) *
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="10000000"
                          required
                          value={line.unitPrice}
                          onChange={(e) => updateLine(idx, 'unitPrice', e.target.value)}
                          className={`w-full h-[38px] flex-1 min-w-0 px-2.5 rounded-xl bg-white border text-right font-semibold text-xs focus:ring-2 ${
                            Number(line.unitPrice) > 10000000
                              ? 'border-rose-400 bg-rose-50 text-rose-700 focus:ring-rose-500/20'
                              : 'border-slate-200 focus:ring-[#248277]/20 focus:border-[#248277]'
                          }`}
                        />
                        <button
                          type="button"
                          disabled={details.length <= 1}
                          onClick={() => removeLine(idx)}
                          title="Xóa dòng này"
                          className="h-[38px] w-[34px] shrink-0 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 rounded-xl transition-colors"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Total Bar */}
          <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
            <div>
              <span className="text-xs font-bold text-emerald-900 uppercase">Tổng tiền thanh toán:</span>
            </div>
            <div className="text-xl font-black text-emerald-700">
              {formatVND(calculateTotal())}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50"
            >
              {saving ? 'Đang tạo phiếu...' : 'Xác Nhận Nhập Kho'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
