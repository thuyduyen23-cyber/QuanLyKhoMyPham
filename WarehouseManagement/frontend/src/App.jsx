import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import PrintInvoiceModal from './components/PrintInvoiceModal';
import ProfileModal from './components/ProfileModal';
import DashboardView from './views/DashboardView';
import ProductsView from './views/ProductsView';
import InventoryView from './views/InventoryView';
import CategoriesView from './views/CategoriesView';
import BatchesView from './views/BatchesView';
import ImportTicketsView from './views/ImportTicketsView';
import ExportTicketsView from './views/ExportTicketsView';
import SuppliersView from './views/SuppliersView';
import BrandsView from './views/BrandsView';
import BranchesView from './views/BranchesView';
import UsersView from './views/UsersView';
import ReportsView from './views/ReportsView';
import LoginView from './views/LoginView';
import { warehouseService } from './services/warehouseService';

function MainApp() {
  const { isAuthenticated, user } = useAuth();
  const [currentView, setCurrentView] = useState(() => {
    if (user?.role === 'ADMIN') return 'users';
    if (user?.role === 'STAFF') return 'products';
    return 'dashboard';
  });
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [productStockFilter, setProductStockFilter] = useState('all');
  const [batchStatusFilter, setBatchStatusFilter] = useState('ALL');

  // Print Modal State
  const [printTicket, setPrintTicket] = useState(null);
  const [printType, setPrintType] = useState('IMPORT');

  // Profile Modal State (Cho phép sửa thông tin của chính mình)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Alerts
  const [lowStockCount, setLowStockCount] = useState(0);
  const [expiringCount, setExpiringCount] = useState(0);

  // Khi đăng xuất, reset hoàn toàn state view
  useEffect(() => {
    if (!isAuthenticated) {
      setCurrentView('dashboard');
      setSelectedCategoryId('');
      setProductStockFilter('all');
      setBatchStatusFilter('ALL');
    }
  }, [isAuthenticated]);

  // Tách biệt hoàn toàn giao diện ADMIN, MANAGER và STAFF:
  // - ADMIN: Chỉ vào duy nhất màn hình Quản trị Tài khoản người dùng ('users')
  // - MANAGER: Dùng toàn bộ các chức năng kho vận trừ Quản trị Tài khoản ('users')
  // - STAFF: Không được vào Quản trị Tài khoản ('users'), Tổng quan hoạt động ('dashboard'), Báo cáo & Thống kê ('reports') và các mục danh mục của Manager
  useEffect(() => {
    if (!user) return;
    if (user.role === 'ADMIN') {
      if (currentView !== 'users') {
        setCurrentView('users');
      }
    } else if (user.role === 'STAFF') {
      const restrictedForStaff = ['users', 'dashboard', 'reports', 'categories', 'suppliers', 'branches'];
      if (restrictedForStaff.includes(currentView)) {
        setCurrentView('products');
      }
    } else if (currentView === 'users') {
      setCurrentView('dashboard');
    }
  }, [user, currentView]);

  useEffect(() => {
    if (isAuthenticated) {
      loadAlertMetrics();
    }
  }, [isAuthenticated, currentView]);

  const loadAlertMetrics = async () => {
    try {
      const res = await warehouseService.getDashboardStats();
      if (res?.stats) {
        setLowStockCount(res.stats.lowStockCount || 0);
        setExpiringCount((res.stats.expiringSoonCount || 0) + (res.stats.expiredCount || 0));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenPrint = (ticket, type) => {
    setPrintTicket(ticket);
    setPrintType(type);
  };

  // Issue 3 Fix: Điều hướng từ nút cảnh báo Header -> Lọc chính xác các sản phẩm/lô tương ứng
  const handleNavigateAlert = (view, filter) => {
    if (view === 'products') {
      setProductStockFilter(filter || 'low');
      setSelectedCategoryId('');
      setCurrentView('products');
    } else if (view === 'batches') {
      setBatchStatusFilter(filter || 'EXPIRING_SOON');
      setCurrentView('batches');
    } else {
      setCurrentView(view);
    }
  };

  // Điều hướng từ Sidebar -> xem toàn bộ danh mục thông thường
  const handleSidebarNavigate = (view) => {
    if (view === 'products') {
      setProductStockFilter('all');
    }
    if (view === 'batches') {
      setBatchStatusFilter('ALL');
    }
    setCurrentView(view);
  };

  if (!isAuthenticated) {
    return <LoginView />;
  }

  return (
    <div className="flex min-h-screen bg-[#F8FCF9] text-slate-800">
      {/* Left Sidebar */}
      <Sidebar
        currentView={currentView}
        setCurrentView={handleSidebarNavigate}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Sticky Header */}
        <Header
          lowStockCount={lowStockCount}
          expiringCount={expiringCount}
          onNavigateAlert={handleNavigateAlert}
          onOpenProfile={() => setIsProfileModalOpen(true)}
        />

        {/* View Router */}
        <main className="flex-1 pb-12">
          {user?.role === 'ADMIN' ? (
            <UsersView />
          ) : (
            <>
              {currentView === 'dashboard' && user?.role === 'MANAGER' && (
                <DashboardView
                  onNavigate={(v, catId) => {
                    if (catId) setSelectedCategoryId(String(catId));
                    setCurrentView(v);
                  }}
                  onSelectTicketForPrint={handleOpenPrint}
                />
              )}
              {currentView === 'reports' && user?.role === 'MANAGER' && (
                <ReportsView onSelectTicketForPrint={handleOpenPrint} />
              )}
              {currentView === 'products' && (
                <ProductsView
                  initialCategoryId={selectedCategoryId}
                  initialFilterStock={productStockFilter}
                  onClearCategory={() => setSelectedCategoryId('')}
                  onClearFilterStock={() => setProductStockFilter('all')}
                />
              )}
              {currentView === 'inventory' && (
                <InventoryView
                  onNavigate={(v) => setCurrentView(v)}
                />
              )}
              {currentView === 'categories' && (
                <CategoriesView
                  onNavigateToProducts={(catId) => {
                    setSelectedCategoryId(catId ? String(catId) : '');
                    setProductStockFilter('all');
                    setCurrentView('products');
                  }}
                />
              )}
              {currentView === 'batches' && (
                <BatchesView
                  initialStatusFilter={batchStatusFilter}
                  onNavigateToExport={(v) => setCurrentView(v)}
                  onClearStatusFilter={() => setBatchStatusFilter('ALL')}
                />
              )}
              {currentView === 'imports' && (
                <ImportTicketsView onSelectTicketForPrint={handleOpenPrint} />
              )}
              {currentView === 'exports' && (
                <ExportTicketsView onSelectTicketForPrint={handleOpenPrint} />
              )}
              {currentView === 'brands' && <BrandsView />}
              {currentView === 'suppliers' && <SuppliersView />}
              {currentView === 'branches' && (
                user?.role === 'MANAGER' ? (
                  <BranchesView />
                ) : (
                  <DashboardView
                    onNavigate={(v, catId) => {
                      if (catId) setSelectedCategoryId(String(catId));
                      setCurrentView(v);
                    }}
                    onSelectTicketForPrint={handleOpenPrint}
                  />
                )
              )}
            </>
          )}
        </main>
      </div>

      {/* Printable Invoice Modal */}
      <PrintInvoiceModal
        isOpen={!!printTicket}
        onClose={() => setPrintTicket(null)}
        ticket={printTicket}
        type={printType}
      />

      {/* Profile Modal - Cho phép sửa thông tin của chính mình */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
