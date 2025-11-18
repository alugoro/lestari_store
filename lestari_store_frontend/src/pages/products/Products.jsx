import { useState, useEffect } from 'react';
import productsService from '../../services/productsService';
import purchaseService from '../../services/purchaseService';
import kasirService from '../../services/kasirService';
import useAuthStore from '../../stores/authStore';
import { formatCurrency, formatNumber } from '../../utils/formatCurrency';
import ActionDropdown from '../../components/common/ActionDropdown';
import useAnimeReveal from '../../hooks/useAnimeReveal';

function Products() {
  const [products, setProducts] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    product_type_id: '',
    is_active: '',
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 15,
    total: 0,
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    product_type_id: '',
    name: '',
    code: '',
    description: '',
    price_per_unit: '',
    purchase_price: '',
    current_stock: '',
    unit: 'pcs',
    is_active: true,
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const headerRef = useAnimeReveal();
  const filtersRef = useAnimeReveal({ translateY: [16, 0], duration: 450 });
  const listRef = useAnimeReveal({ translateY: [32, 0], delayStep: 30, duration: 550 });
  const { user } = useAuthStore();
  const userRole = user?.role;
  const isOwnerOrAdmin = userRole === 'owner' || userRole === 'admin';
  const isCashier = userRole === 'kasir';
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedStockProduct, setSelectedStockProduct] = useState(null);
  const [stockForm, setStockForm] = useState({
    adjustment_type: 'increase',
    quantity: '',
    notes: '',
  });
  const [stockSaving, setStockSaving] = useState(false);
  const [stockHistory, setStockHistory] = useState([]);
  const [stockHistoryLoading, setStockHistoryLoading] = useState(false);
  const [stockHistoryFilters, setStockHistoryFilters] = useState({
    search: '',
    type: '',
  });
  const [stockHistoryPagination, setStockHistoryPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
  });

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, [filters, pagination.current_page]);

  // Fetch product types
  useEffect(() => {
    fetchProductTypes();
  }, []);

  useEffect(() => {
    if (!isOwnerOrAdmin) return;
    fetchStockHistory();
  }, [
    isOwnerOrAdmin,
    stockHistoryFilters.search,
    stockHistoryFilters.type,
    stockHistoryPagination.current_page,
  ]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      // Clean up params - remove empty strings
      const params = {
        page: pagination.current_page,
        per_page: pagination.per_page,
      };
      
      if (filters.search && filters.search.trim() !== '') {
        params.search = filters.search;
      }
      if (filters.product_type_id && filters.product_type_id !== '') {
        params.product_type_id = filters.product_type_id;
      }
      if (filters.is_active && filters.is_active !== '') {
        params.is_active = filters.is_active;
      }
      
      const response = await productsService.getProducts(params);
      setProducts(response.data.data || []);
      setPagination({
        current_page: response.data.current_page,
        per_page: response.data.per_page,
        total: response.data.total,
      });
    } catch (error) {
      console.error('Fetch products error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductTypes = async () => {
    try {
      const response = await kasirService.getProductTypes();
      setProductTypes(response.data || []);
    } catch (error) {
      console.error('Fetch product types error:', error);
    }
  };

  const fetchStockHistory = async () => {
    if (!isOwnerOrAdmin) return;
    try {
      setStockHistoryLoading(true);
      const params = {
        page: stockHistoryPagination.current_page,
        per_page: stockHistoryPagination.per_page,
      };

      if (stockHistoryFilters.search && stockHistoryFilters.search.trim() !== '') {
        params.search = stockHistoryFilters.search.trim();
      }

      if (stockHistoryFilters.type) {
        params.type = stockHistoryFilters.type;
      }

      const response = await purchaseService.getStockMovements(params);
      const paginationData = response?.data;

      if (!paginationData) {
        setStockHistory([]);
        setStockHistoryPagination((prev) => ({
          ...prev,
          total: 0,
        }));
        return;
      }

      setStockHistory(paginationData.data || []);
      setStockHistoryPagination((prev) => ({
        ...prev,
        current_page: paginationData.current_page,
        per_page: paginationData.per_page,
        total: paginationData.total,
      }));
    } catch (error) {
      console.error('Fetch stock history error:', error);
    } finally {
      setStockHistoryLoading(false);
    }
  };

  const handleStockHistoryFilterChange = (key, value) => {
    setStockHistoryFilters({ ...stockHistoryFilters, [key]: value });
    setStockHistoryPagination({ ...stockHistoryPagination, current_page: 1 });
  };

  const handleStockHistoryPageChange = (direction) => {
    setStockHistoryPagination((prev) => {
      const newPage = direction === 'next' ? prev.current_page + 1 : prev.current_page - 1;
      if (newPage < 1) return prev;
      const totalPages = Math.max(1, Math.ceil(prev.total / prev.per_page));
      if (newPage > totalPages) return prev;
      return { ...prev, current_page: newPage };
    });
  };

  const openStockModal = (product) => {
    if (!isOwnerOrAdmin) return;
    setSelectedStockProduct(product);
    setStockForm({
      adjustment_type: 'increase',
      quantity: '',
      notes: '',
    });
    setShowStockModal(true);
  };

  const handleStockAdjustment = async () => {
    if (!selectedStockProduct) return;

    if (!stockForm.quantity || parseFloat(stockForm.quantity) <= 0) {
      alert('Mohon masukkan jumlah stok yang valid');
      return;
    }

    if (!stockForm.notes || stockForm.notes.trim() === '') {
      alert('Mohon berikan alasan perubahan stok');
      return;
    }

    const parsedQuantity = Math.abs(parseFloat(stockForm.quantity));
    const normalizedQuantity = stockForm.adjustment_type === 'decrease' ? -parsedQuantity : parsedQuantity;

    try {
      setStockSaving(true);
      await purchaseService.stockAdjustment({
        product_id: selectedStockProduct.id,
        quantity: normalizedQuantity,
        notes: stockForm.notes.trim(),
      });
      setShowStockModal(false);
      setSelectedStockProduct(null);
      setStockForm({
        adjustment_type: 'increase',
        quantity: '',
        notes: '',
      });
      fetchProducts();
      fetchStockHistory();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal mengubah stok';
      alert(errorMessage);
    } finally {
      setStockSaving(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, current_page: 1 });
  };

  const handleAddProduct = async () => {
    try {
      setSaving(true);
      // Validate required fields
      if (!formData.product_type_id || !formData.name || !formData.code || !formData.price_per_unit) {
        alert('Mohon lengkapi semua field yang wajib diisi');
        setSaving(false);
        return;
      }
      
      // Prepare data with proper types
      const submitData = {
        ...formData,
        product_type_id: parseInt(formData.product_type_id),
        price_per_unit: parseFloat(formData.price_per_unit),
        purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : null,
        current_stock: formData.current_stock ? parseFloat(formData.current_stock) : 0,
        is_active: formData.is_active ? true : false,
      };
      
      await productsService.createProduct(submitData);
      setShowAddModal(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.errors 
        ? JSON.stringify(error.response.data.errors || error.response.data.message)
        : 'Gagal menambah produk';
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleEditProduct = async () => {
    try {
      setSaving(true);
      // Prepare data with proper types
      const { purchase_price, current_stock, ...restFormData } = formData;
      const submitData = {
        ...restFormData,
        product_type_id: formData.product_type_id ? parseInt(formData.product_type_id) : undefined,
        price_per_unit: formData.price_per_unit ? parseFloat(formData.price_per_unit) : undefined,
        is_active: formData.is_active ? true : false,
      };
      
      await productsService.updateProduct(selectedProduct.id, submitData);
      setShowEditModal(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.errors 
        ? JSON.stringify(error.response.data.errors || error.response.data.message)
        : 'Gagal update produk';
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!isOwnerOrAdmin) {
      alert('Anda tidak memiliki akses untuk menghapus produk');
      return;
    }
    if (!confirm('Yakin hapus produk ini?')) return;
    try {
      await productsService.deleteProduct(id);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal hapus produk');
    }
  };

  const handleToggleStatus = async (id) => {
    if (!isOwnerOrAdmin) {
      alert('Anda tidak memiliki akses untuk mengubah status produk');
      return;
    }
    try {
      await productsService.toggleProductStatus(id);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal toggle status');
    }
  };

  const resetForm = () => {
    setFormData({
      product_type_id: '',
      name: '',
      code: '',
      description: '',
      price_per_unit: '',
      purchase_price: '',
      current_stock: '',
      unit: 'pcs',
      is_active: true,
      image: null,
    });
    setImagePreview(null);
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setFormData({
      product_type_id: product.product_type_id,
      name: product.name,
      code: product.code,
      description: product.description || '',
      price_per_unit: product.price_per_unit,
      purchase_price: product.purchase_price || '',
      current_stock: product.current_stock,
      unit: product.unit,
      is_active: product.is_active,
      image: null,
    });
    setImagePreview(product.image_url ? `http://localhost:8000${product.image_url}` : null);
    setShowEditModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Calculate statistics
  const statistics = {
    total_products: pagination.total,
    active_products: products.filter(p => p.is_active).length,
    inactive_products: products.filter(p => !p.is_active).length,
    low_stock: products.filter(p => p.current_stock < 10).length,
  };

  const totalPages = Math.ceil(pagination.total / pagination.per_page);
  const totalStockHistoryPages = Math.max(
    1,
    Math.ceil((stockHistoryPagination.total || 0) / (stockHistoryPagination.per_page || 1))
  );

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div ref={headerRef} className="mb-2 opacity-0">
          <h1 className="text-4xl font-bold bg-linear-to-r from-gray-800 via-blue-700 to-purple-700 bg-clip-text text-transparent mb-2">Manajemen Produk</h1>
          <p className="text-gray-600 text-lg">Kelola produk dan stok toko</p>
        </div>

        {/* Statistics Cards */}
        <div ref={filtersRef} className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4 opacity-0">
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total Produk</h3>
            <p className="text-3xl font-bold bg-linear-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">{statistics.total_products}</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Produk Aktif</h3>
            <p className="text-3xl font-bold bg-linear-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">{statistics.active_products}</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Produk Nonaktif</h3>
            <p className="text-3xl font-bold bg-linear-to-r from-red-600 to-red-700 bg-clip-text text-transparent">{statistics.inactive_products}</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Stok Rendah</h3>
            <p className="text-3xl font-bold bg-linear-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">{statistics.low_stock}</p>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap gap-4 flex-1">
            <input
              type="text"
              placeholder="Cari produk..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all min-w-[200px]"
            />
            <select
              value={filters.product_type_id}
              onChange={(e) => handleFilterChange('product_type_id', e.target.value)}
              className="border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
            >
              <option value="">Semua Tipe</option>
              {productTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            <select
              value={filters.is_active}
              onChange={(e) => handleFilterChange('is_active', e.target.value)}
              className="border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
            >
              <option value="">Semua Status</option>
              <option value="1">Aktif</option>
              <option value="0">Nonaktif</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
              className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              {viewMode === 'grid' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              )}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-linear-to-r from-blue-500 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-300"
            >
              + Tambah Produk
            </button>
          </div>
        </div>

        {/* Products Display */}
        <div ref={listRef} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden opacity-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="p-6">
              {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <p className="text-lg">Tidak ada produk ditemukan</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onEdit={openEditModal}
                      onDelete={handleDeleteProduct}
                      onToggleStatus={handleToggleStatus}
                      onAdjustStock={openStockModal}
                      permissions={{
                        canManageStatus: isOwnerOrAdmin,
                        canDelete: isOwnerOrAdmin,
                        canAdjustStock: isOwnerOrAdmin,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gambar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kode</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipe</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Harga</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stok</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((product) => {
                    const actionItems = [
                      {
                        label: 'Edit Produk',
                        onClick: () => openEditModal(product),
                      },
                      isOwnerOrAdmin && {
                        label: 'Ubah Stok',
                        onClick: () => openStockModal(product),
                      },
                      isOwnerOrAdmin && {
                        label: 'Hapus Produk',
                        onClick: () => handleDeleteProduct(product.id),
                        danger: true,
                      },
                    ];
                    return (
                      <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        {product.image_url ? (
                          <img
                            src={`http://localhost:8000${product.image_url}`}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{product.code}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{product.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{product.product_type?.name || '-'}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-blue-600">{formatCurrency(product.price_per_unit)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {formatNumber(product.current_stock)} {product.unit}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-2">
                          <ActionDropdown
                            label="Actions"
                            actions={actionItems}
                            size="sm"
                            variant="primary"
                          />
                          {isOwnerOrAdmin && (
                            <button
                              onClick={() => handleToggleStatus(product.id)}
                              className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                                product.is_active
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                              }`}
                              title={product.is_active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
                              aria-label={product.is_active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
                            >
                              {product.is_active ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-500">
            Menampilkan {products.length} dari {pagination.total} produk
          </p>
          <div className="flex space-x-2">
            <button
              disabled={pagination.current_page === 1}
              onClick={() => setPagination({ ...pagination, current_page: pagination.current_page - 1 })}
              className="px-3 py-1 border-2 border-gray-200 rounded-xl disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <span className="px-3 py-1">{pagination.current_page} / {totalPages}</span>
            <button
              disabled={pagination.current_page === totalPages}
              onClick={() => setPagination({ ...pagination, current_page: pagination.current_page + 1 })}
              className="px-3 py-1 border-2 border-gray-200 rounded-xl disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>

        {/* Stock History */}
        {isOwnerOrAdmin && (
          <div className="mt-10 space-y-4">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50">
              <div className="flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Cari kode referensi..."
                  value={stockHistoryFilters.search}
                  onChange={(e) => handleStockHistoryFilterChange('search', e.target.value)}
                  className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 focus:bg-white transition-all"
                />
                <select
                  value={stockHistoryFilters.type}
                  onChange={(e) => handleStockHistoryFilterChange('type', e.target.value)}
                  className="w-full md:w-60 border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 focus:bg-white transition-all"
                >
                  <option value="">Semua Tipe</option>
                  <option value="restock">Restock</option>
                  <option value="sale">Penjualan</option>
                  <option value="adjustment">Penyesuaian</option>
                </select>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
              {stockHistoryLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                </div>
              ) : stockHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" />
                  </svg>
                  <p className="text-lg">Belum ada riwayat perubahan stok</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Referensi</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produk</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Perubahan</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sebelum</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sesudah</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alasan</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {stockHistory.map((movement) => {
                        const quantity = Number(movement.quantity || 0);
                        const badgeColor =
                          quantity > 0
                            ? 'bg-green-100 text-green-700'
                            : quantity < 0
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-700';
                        return (
                          <tr key={movement.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{movement.reference_code}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              <p className="font-semibold">{movement.product?.name || '-'}</p>
                              <p className="text-xs text-gray-500">{movement.product?.code || ''}</p>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
                                {quantity > 0 ? '+' : ''}
                                {formatNumber(Math.abs(quantity))} {movement.product?.unit || ''}
                              </span>
                              <p className="text-xs text-gray-500 capitalize mt-1">{movement.type}</p>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {formatNumber(Number(movement.stock_before || 0))} {movement.product?.unit || ''}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {formatNumber(Number(movement.stock_after || 0))} {movement.product?.unit || ''}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">{movement.notes || '-'}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{movement.user?.name || '-'}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {movement.created_at ? new Date(movement.created_at).toLocaleString() : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Menampilkan {stockHistory.length} dari {stockHistoryPagination.total || 0} perubahan stok
              </p>
              <div className="flex space-x-2">
                <button
                  disabled={stockHistoryPagination.current_page === 1}
                  onClick={() => handleStockHistoryPageChange('prev')}
                  className="px-3 py-1 border-2 border-gray-200 rounded-xl disabled:opacity-50 hover:bg-gray-50 transition-colors"
                >
                  Previous
                </button>
                <span className="px-3 py-1">
                  {stockHistoryPagination.current_page} / {totalStockHistoryPages}
                </span>
                <button
                  disabled={stockHistoryPagination.current_page === totalStockHistoryPages}
                  onClick={() => handleStockHistoryPageChange('next')}
                  className="px-3 py-1 border-2 border-gray-200 rounded-xl disabled:opacity-50 hover:bg-gray-50 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Product Modal */}
        {showAddModal && (
          <ProductModal
            title="Tambah Produk Baru"
            formData={formData}
            setFormData={setFormData}
            imagePreview={imagePreview}
            handleImageChange={handleImageChange}
            productTypes={productTypes}
            saving={saving}
            onSave={handleAddProduct}
            onClose={() => {
              setShowAddModal(false);
              resetForm();
            }}
            mode="add"
            canEditStatus
          />
        )}

        {/* Edit Product Modal */}
        {showEditModal && selectedProduct && (
          <ProductModal
            title="Edit Produk"
            formData={formData}
            setFormData={setFormData}
            imagePreview={imagePreview}
            handleImageChange={handleImageChange}
            productTypes={productTypes}
            saving={saving}
            onSave={handleEditProduct}
            onClose={() => {
              setShowEditModal(false);
              resetForm();
            }}
            mode="edit"
            canEditStatus={!isCashier}
          />
        )}

        {/* Stock Adjustment Modal */}
        {showStockModal && selectedStockProduct && (
          <StockAdjustmentModal
            product={selectedStockProduct}
            formData={stockForm}
            setFormData={setStockForm}
            saving={stockSaving}
            onSave={handleStockAdjustment}
            onClose={() => {
              setShowStockModal(false);
              setSelectedStockProduct(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

// Product Card Component
function ProductCard({ product, onEdit, onDelete, onToggleStatus, onAdjustStock, permissions = {} }) {
  const { canManageStatus = false, canDelete = false, canAdjustStock = false } = permissions;
  const actionItems = [
    {
      label: 'Edit Produk',
      onClick: () => onEdit(product),
    },
    canAdjustStock && {
      label: 'Ubah Stok',
      onClick: () => onAdjustStock(product),
    },
    canDelete && {
      label: 'Hapus Produk',
      onClick: () => onDelete(product.id),
      danger: true,
    },
  ];
  const ToggleIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      {product.is_active ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      )}
    </svg>
  );
  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-300 group overflow-visible">
      <div className="aspect-4/3 bg-gray-100 relative overflow-hidden">
        {product.image_url ? (
          <img
            src={`http://localhost:8000${product.image_url}`}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <span
            className={`px-2 py-1 rounded-full text-[11px] font-medium ${
              product.is_active ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}
          >
            {product.is_active ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>
      </div>
      <div className="p-3 space-y-2">
        <div className="space-y-1">
          <p className="text-[11px] text-gray-500 font-medium">{product.code}</p>
          <h3 className="text-base font-semibold text-gray-900 truncate">{product.name}</h3>
          <p className="text-xs text-gray-500">{product.product_type?.name || '-'}</p>
        </div>
        <div>
          <p className="text-lg font-bold text-blue-600">{formatCurrency(product.price_per_unit)}</p>
          <p className="text-xs text-gray-500">
            Stok: {formatNumber(product.current_stock)} {product.unit}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ActionDropdown
            label="Actions"
            actions={actionItems}
            size="sm"
            variant="primary"
            className="flex-1"
          />
          {canManageStatus && (
            <button
              onClick={() => onToggleStatus(product.id)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                product.is_active
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
              title={product.is_active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
              aria-label={product.is_active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
            >
              <ToggleIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Product Modal Component
function ProductModal({
  title,
  formData,
  setFormData,
  imagePreview,
  handleImageChange,
  productTypes,
  saving,
  onSave,
  onClose,
  mode = 'add',
  canEditStatus = true,
}) {
  const isEditMode = mode === 'edit';
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in">
        <h2 className="text-2xl font-bold bg-linear-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent mb-6">{title}</h2>
        
        <div className="space-y-4">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Gambar Produk</label>
            <div className="flex items-center space-x-4">
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-24 h-24 object-cover rounded-xl border-2 border-gray-200"
                />
              )}
              <label className="cursor-pointer">
                <div className="px-4 py-2 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors text-sm font-medium">
                  {imagePreview ? 'Ganti Gambar' : 'Pilih Gambar'}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Product Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipe Produk *</label>
            <select
              value={formData.product_type_id}
              onChange={(e) => setFormData({ ...formData, product_type_id: e.target.value })}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
              required
            >
              <option value="">Pilih Tipe Produk</option>
              {productTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          {/* Name and Code */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nama Produk *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kode Produk *</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
              rows="3"
            />
          </div>

          {/* Price */}
          <div className={`grid gap-4 ${!isEditMode ? 'md:grid-cols-2' : ''}`}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Harga Jual *</label>
              <input
                type="number"
                value={formData.price_per_unit}
                onChange={(e) => setFormData({ ...formData, price_per_unit: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                required
                min="0"
              />
            </div>
            {!isEditMode && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Harga Beli</label>
                <input
                  type="number"
                  value={formData.purchase_price}
                  onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                  min="0"
                />
              </div>
            )}
          </div>

          {/* Stock and Unit */}
          <div className={`grid gap-4 ${!isEditMode ? 'md:grid-cols-2' : ''}`}>
            {!isEditMode && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Stok Awal *</label>
                <input
                  type="number"
                  value={formData.current_stock}
                  onChange={(e) => setFormData({ ...formData, current_stock: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                  required
                  min="0"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Satuan *</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 focus:bg-white transition-all"
                required
              >
                <option value="pcs">Pcs</option>
                <option value="ons">Ons</option>
              </select>
            </div>
          </div>

          {/* Active Status */}
          <div>
            {canEditStatus ? (
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Produk Aktif</span>
              </label>
            ) : (
              <div className="p-3 bg-gray-50 rounded-xl text-sm text-gray-600">
                Status Produk:{' '}
                <span className={`font-semibold ${formData.is_active ? 'text-green-600' : 'text-red-600'}`}>
                  {formData.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="flex-1 bg-linear-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 shadow-lg shadow-blue-500/30 disabled:opacity-50 transition-all"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StockAdjustmentModal({ product, formData, setFormData, saving, onSave, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Penyesuaian Stok</h2>
        <p className="text-gray-500 mb-4">
          {product.name} ({product.code}) • Stok saat ini:{' '}
          <span className="font-semibold text-gray-800">
            {formatNumber(Number(product.current_stock || 0))} {product.unit}
          </span>
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Perubahan</label>
            <div className="grid grid-cols-2 gap-3">
              {['increase', 'decrease'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, adjustment_type: type })}
                  className={`py-3 rounded-xl font-semibold border-2 transition-all ${
                    formData.adjustment_type === type
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'border-gray-200 text-gray-600 hover:border-purple-300 hover:text-purple-600'
                  }`}
                >
                  {type === 'increase' ? 'Tambah Stok' : 'Kurangi Stok'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah *</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 focus:bg-white transition-all"
              placeholder="Masukkan jumlah perubahan stok"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Alasan Perubahan *</label>
            <textarea
              rows="3"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 focus:bg-white transition-all"
              placeholder="Contoh: Barang rusak, stok fisik tidak sesuai, koreksi sistem, dll"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onSave}
            disabled={saving}
            className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 shadow-lg shadow-purple-500/30 disabled:opacity-50 transition-all"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Products;
