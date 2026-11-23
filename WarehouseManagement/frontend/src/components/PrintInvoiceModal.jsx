import React from 'react';
import { Printer, X } from 'lucide-react';
import Modal from './Modal';

export default function PrintInvoiceModal({ isOpen, onClose, ticket, type = 'IMPORT' }) {
  if (!ticket) return null;

  const isImport = type === 'IMPORT';
  const title = isImport ? 'PHIẾU NHẬP KHO MỸ PHẨM' : 'PHIẾU XUẤT KHO MỸ PHẨM';

  const formatVND = (num) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num || 0);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chứng từ: ${ticket.receiptId}`}
      subtitle="Bản in chuẩn nghiệp vụ quản lý kho"
      maxWidth="max-w-4xl"
    >
      <div className="flex justify-end gap-2 mb-4 no-print">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#248277] to-[#358F80] hover:from-[#14746F] hover:to-[#248277] text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-[#248277]/20"
        >
          <Printer className="w-4 h-4" />
          <span>In Chứng Từ</span>
        </button>
      </div>

      {/* Printable Area */}
      <div id="printable-ticket" className="p-8 bg-white border border-slate-200 rounded-xl text-slate-800">
        {/* Header Document */}
        <div className="flex justify-between items-start border-b border-slate-200 pb-6 mb-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">CÔNG TY PHÂN PHỐI MỸ PHẨM CHÍNH HÃNG</h2>
            <p className="text-xs text-slate-500 mt-1">Hệ Thống Kho Trung Tâm & Chi Nhánh Toàn Quốc</p>
            <p className="text-xs text-slate-500">Địa chỉ: {ticket.branchName || "Kho Tổng Hà Nội"}</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-600">
              Mẫu số: 01-VT/KHO
            </span>
            <p className="text-xs text-slate-400 mt-1">Mã phiếu: <strong>#{ticket.receiptId}</strong></p>
            <p className="text-xs text-slate-400">
              Ngày lập: {new Date(ticket.receiptDate).toLocaleString('vi-VN')}
            </p>
          </div>
        </div>

        {/* Title */}
        <div className="text-center my-6">
          <h1 className="text-2xl font-black tracking-wide text-forest-950 uppercase">
            {title}
          </h1>
          <p className="text-xs text-slate-500 mt-1 italic">
            (Liên 1: Lưu tại kho - Liên 2: Bộ phận kế toán)
          </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <p className="mb-1">
              <span className="font-semibold text-slate-600">{isImport ? 'Nhà cung cấp:' : 'Hình thức xuất:'}</span>{' '}
              <span className="font-bold text-slate-900">{isImport ? ticket.supplierName : (ticket.exportType || 'Bán lẻ')}</span>
            </p>
            <p className="mb-1">
              <span className="font-semibold text-slate-600">Kho thực hiện:</span>{' '}
              <span className="text-slate-900 font-medium">{ticket.branchName}</span>
            </p>
          </div>
          <div>
            <p className="mb-1">
              <span className="font-semibold text-slate-600">Người lập phiếu:</span>{' '}
              <span className="font-bold text-slate-900">{ticket.employeeName || 'Nhân viên'}</span>
            </p>
            <p className="mb-1">
              <span className="font-semibold text-slate-600">Ghi chú:</span>{' '}
              <span className="text-slate-700 italic">{ticket.notes || 'Không có ghi chú'}</span>
            </p>
          </div>
        </div>

        {/* Table Details */}
        <div className="overflow-x-auto mb-6">
          <table className="w-full text-xs border border-slate-300">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                <th className="py-2 px-2 border-r border-slate-300 text-center w-10">STT</th>
                <th className="py-2 px-3 border-r border-slate-300 text-left">SKU</th>
                <th className="py-2 px-3 border-r border-slate-300 text-left">Tên mỹ phẩm</th>
                <th className="py-2 px-2 border-r border-slate-300 text-center">ĐVT</th>
                <th className="py-2 px-2 border-r border-slate-300 text-center">Số Lô</th>
                <th className="py-2 px-2 border-r border-slate-300 text-center">NSX</th>
                <th className="py-2 px-2 border-r border-slate-300 text-center">HSD</th>
                <th className="py-2 px-2 border-r border-slate-300 text-center">SL</th>
                <th className="py-2 px-3 border-r border-slate-300 text-right">Đơn giá</th>
                <th className="py-2 px-3 text-right">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ticket.details && ticket.details.map((d, index) => (
                <tr key={index} className="hover:bg-slate-50/50">
                  <td className="py-2 px-2 border-r border-slate-200 text-center">{index + 1}</td>
                  <td className="py-2 px-3 border-r border-slate-200 font-mono font-medium">{d.sku}</td>
                  <td className="py-2 px-3 border-r border-slate-200 font-semibold text-slate-900">{d.productName}</td>
                  <td className="py-2 px-2 border-r border-slate-200 text-center">{d.unit || 'Hộp'}</td>
                  <td className="py-2 px-2 border-r border-slate-200 text-center font-mono">{d.batchCode || 'LOT-2026'}</td>
                  <td className="py-2 px-2 border-r border-slate-200 text-center">{d.manufactureDate || 'N/A'}</td>
                  <td className="py-2 px-2 border-r border-slate-200 text-center">{d.expiryDate || 'N/A'}</td>
                  <td className="py-2 px-2 border-r border-slate-200 text-center font-bold text-slate-900">{d.quantity}</td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right">{formatVND(d.unitPrice)}</td>
                  <td className="py-2 px-3 text-right font-bold text-forest-900">{formatVND(d.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                <td colSpan="7" className="py-2.5 px-3 text-right border-r border-slate-300 uppercase">
                  Tổng cộng:
                </td>
                <td className="py-2.5 px-2 text-center border-r border-slate-300 text-forest-950 font-black">
                  {ticket.details ? ticket.details.reduce((sum, d) => sum + (d.quantity || 0), 0) : 0}
                </td>
                <td className="py-2.5 px-3 border-r border-slate-300"></td>
                <td className="py-2.5 px-3 text-right text-forest-950 text-sm font-black">
                  {formatVND(ticket.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-4 gap-4 text-center text-xs mt-12 pt-4">
          <div>
            <p className="font-bold text-slate-800">Người lập phiếu</p>
            <p className="text-[10px] text-slate-400 italic">(Ký, họ tên)</p>
            <div className="h-16"></div>
            <p className="font-semibold text-slate-700">{ticket.employeeName || 'Nguyễn Văn A'}</p>
          </div>
          <div>
            <p className="font-bold text-slate-800">Người giao nhận</p>
            <p className="text-[10px] text-slate-400 italic">(Ký, họ tên)</p>
            <div className="h-16"></div>
            <p className="font-semibold text-slate-700">Đại diện</p>
          </div>
          <div>
            <p className="font-bold text-slate-800">Thủ kho mỹ phẩm</p>
            <p className="text-[10px] text-slate-400 italic">(Ký, họ tên)</p>
            <div className="h-16"></div>
            <p className="font-semibold text-slate-700">Nguyễn Quốc Tiến Đạt</p>
          </div>
          <div>
            <p className="font-bold text-slate-800">Kế toán trưởng</p>
            <p className="text-[10px] text-slate-400 italic">(Ký, họ tên)</p>
            <div className="h-16"></div>
            <p className="font-semibold text-slate-700">Kế toán kho</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
