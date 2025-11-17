import { useState, useEffect } from 'react';
import purchaseService from '../../services/purchaseService';
import kasirService from '../../services/kasirService';
import { formatCurrency, formatNumber, formatDateTime } from '../../utils/formatCurrency';

function Purchases() {
  const [activeTab, setActiveTab] = useState('create'); // create, history, low-stock
  const [purchases, setPurchases] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Purchase form
  const [purchaseItems, setPurchaseItems] = useState([]);
  const [supplierName, setSupplierName] = useState('');
  const [notes, setNotes] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);

  // Fetch data
  useEffect(() => {
    if (activeTab === 'history') {
      fetchPurchases();
    } else if (activeTab === 'low-stock') {
      fetchLowStock();
    }
  }, [activeTab]);

  useEffect(() => {
    fetchProducts();
  }, [searchQuery]);

  const fetchProducts = async () => {
    try {
      const params = { is_active: 1, per_page: 50 };
      if (searchQuery) params.search = searchQuery;
      
      const response = await kasirService.getProducts(params);
      setProducts(response.data.data || []);
    } catch (error) {
      console.error('Fetch products error:', error);
    }
  };

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const response = await purchaseService.getPurchases({ per_page: 20 });
      setPurchases(response.data.data || []);
    } catch (error) {
      console.error('Fetch purchases error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLowStock = async () => {
    try {
      setLoading(true);
      const response = await purchaseService.getLowStock(20);
      setLowStockProducts(response.data || []);
    } catch (error) {
      console.error('Fetch low stock error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add product to purchase
  const addProductToPurchase = (product) => {
    const existing = purchaseItems.find(item => item.product_id === product.id);
    
    if (existing) {
      alert('Produk sudah ada di list pembelian!');
      return;
    }

    setPurchaseItems([
      ...purchaseItems,
      {
        product_id: product.id,
        product,
        quantity: 1,
        purchase_price: product.purchase_price || 0,
      }
    ]);
    setShowProductModal(false);
  };

  // Update purchase item
  const updatePurchaseItem = (productId, field, value) => {
    setPurchaseItems(
      purchaseItems.map(item =>
        item.product_id === productId
          ? { ...item, [field]: parseFloat(value) || 0 }
          : item
      )
    );
  };

  // Remove purchase item
  const removePurchaseItem = (productId) => {
    setPurchaseItems(purchaseItems.filter(item => item.product_id !== productId));
  };

  // Calculate total
  const calculateTotal = () => {
    return purchaseItems.reduce((total, item) => {
      return total + (item.quantity * item.purchase_price);
    }, 0);
  };

  // Submit purchase
  const handleSubmitPurchase = async () => {
    if (purchaseItems.length === 0) {
      alert('Belum ada produk yang dipilih!');
      return;
    }

    const hasInvalidPrice = purchaseItems.some(item => item.purchase_price <= 0);
    if (hasInvalidPrice) {
      alert('Harga beli harus lebih dari 0!');
      return;
    }

    const hasInvalidQty = purchaseItems.some(item => item.quantity <= 0);
    if (hasInvalidQty) {
      alert('Quantity harus lebih dari 0!');
      return;
    }

    setLoading(true);

    try {
      const data = {
        items: purchaseItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          purchase_price: item.purchase_price,
        })),
        supplier_name: supplierName || 'Supplier',
        notes: notes,
      };

      await purchaseService.createPurchase(data);
      
      alert('Pembelian berhasil dicatat!');
      
      // Reset form
      setPurchaseItems([]);
      setSupplierName('');
      setNotes('');
    } catch (error) {
      alert(error.response?.data?.message || 'Pembelian gagal!');
    } finally {
      setLoading(false);
    }
  };

  const total = calculateTotal();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Pembelian & Stok</h1>
        <p className="text-sm text-gray-600 mt-1">Kelola pembelian barang dan stok gudang</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-thin border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'create'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Buat Pembelian
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'history'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Riwayat Pembelian
        </button>
        <button
          onClick={() => setActiveTab('low-stock')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'low-stock'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Stok Menipis
        </button>
      </div>

      {/* Content */}
      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left - Form */}
          <div className="lg:col-span-2 space-y-4">
            {/* Supplier Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Informasi Supplier</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Supplier
                  </label>
                  <input
                    type="text"
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Contoh: CV. Snack Jaya"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Catatan (Opsional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Catatan pembelian..."
                  />
                </div>
              </div>
            </div>

            {/* Items List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Item Pembelian</h2>
                <button
                  onClick={() => setShowProductModal(true)}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Tambah Produk</span>
                </button>
              </div>

              {purchaseItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Belum ada produk. Click "Tambah Produk" untuk memulai.
                </div>
              ) : (
                <div className="space-y-3">
                  {purchaseItems.map((item) => (
                    <div key={item.product_id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-medium text-gray-900">{item.product.name}</h3>
                          <p className="text-sm text-gray-500">Kode: {item.product.code}</p>
                          <p className="text-xs text-gray-500">
                            Stok saat ini: {formatNumber(item.product.current_stock)} {item.product.unit}
                          </p>
                        </div>
                        <button
                          onClick={() => removePurchaseItem(item.product_id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Quantity ({item.product.unit})
                          </label>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updatePurchaseItem(item.product_id, 'quantity', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                            step={item.product.unit === 'ons' ? '0.5' : '1'}
                            min="0"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Harga Beli (per {item.product.unit})
                          </label>
                          <input
                            type="number"
                            value={item.purchase_price}
                            onChange={(e) => updatePurchaseItem(item.product_id, 'purchase_price', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                            min="0"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Subtotal
                          </label>
                          <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-900">
                            {formatCurrency(item.quantity * item.purchase_price)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right - Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 sticky top-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Ringkasan</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Jumlah Item:</span>
                  <span className="font-medium">{purchaseItems.length} produk</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Quantity:</span>
                  <span className="font-medium">
                    {purchaseItems.reduce((sum, item) => sum + item.quantity, 0).toFixed(2)}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between">
                  <span className="font-medium text-gray-900">Total Pembelian:</span>
                  <span className="font-bold text-lg text-blue-600">{formatCurrency(total)}</span>
                </div>
              </div>

              <button
                onClick={handleSubmitPurchase}
                disabled={loading || purchaseItems.length === 0}
                className="w-full bg-linear-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? 'Processing...' : 'Simpan Pembelian'}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <PurchaseHistory purchases={purchases} loading={loading} />
      )}

      {activeTab === 'low-stock' && (
        <LowStockList products={lowStockProducts} loading={loading} />
      )}

      {/* Product Modal */}
      {showProductModal && (
        <ProductModal
          products={products}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          addProductToPurchase={addProductToPurchase}
          setShowProductModal={setShowProductModal}
        />
      )}
    </div>
  );
}

// Purchase History Component
function PurchaseHistory({ purchases, loading }) {
  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (purchases.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Belum ada riwayat pembelian
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Kode</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tanggal</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Supplier</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
              <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <p className="text-sm font-medium text-gray-900">{purchase.purchase_code}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="text-sm text-gray-600">
                    {formatDateTime(purchase.purchase_date)}
                  </p>
                </td>
                <td className="py-3 px-4">
                  <p className="text-sm text-gray-600">{purchase.supplier_name || '-'}</p>
                </td>
                <td className="py-3 px-4 text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(purchase.total_amount)}
                  </p>
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {purchase.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Low Stock List Component
function LowStockList({ products, loading }) {
  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
        Semua produk stok aman!
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => (
        <div key={product.id} className="bg-white rounded-xl shadow-sm border-2 border-orange-200 p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">{product.name}</h3>
              <p className="text-sm text-gray-500">{product.code}</p>
            </div>
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              Low Stock
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Stok Saat Ini:</span>
              <span className="font-bold text-orange-600">
                {formatNumber(product.current_stock)} {product.unit}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Harga Jual:</span>
              <span className="font-medium">{formatCurrency(product.price_per_unit)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Product Modal Component
function ProductModal({ products, searchQuery, setSearchQuery, addProductToPurchase, setShowProductModal }) {
  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={() => setShowProductModal(false)}
      ></div>
      <div className="fixed inset-x-4 top-20 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl bg-white rounded-xl shadow-2xl z-50 max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-900">Pilih Produk</h2>
            <button
              onClick={() => setShowProductModal(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            autoFocus
          />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {products.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Produk tidak ditemukan</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => addProductToPurchase(product)}
                  className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 cursor-pointer border border-gray-200 transition-colors"
                >
                  <h3 className="font-medium text-sm text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-xs text-gray-500 mb-2">
                    Kode: {product.code} | Stok: {formatNumber(product.current_stock)} {product.unit}
                  </p>
                  <p className="text-sm font-bold text-blue-600">
                    {formatCurrency(product.price_per_unit)}/{product.unit}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Purchases;