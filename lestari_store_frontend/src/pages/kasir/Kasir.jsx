import { useState, useEffect } from 'react';
import kasirService from '../../services/kasirService';
import { formatCurrency, formatNumber } from '../../utils/formatCurrency';

function Kasir() {
  const [products, setProducts] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Payment modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paidAmount, setPaidAmount] = useState('');
  
  // Receipt modal
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);

  // Fetch products & product types
  useEffect(() => {
    fetchData();
  }, [searchQuery, selectedType]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const params = {
        is_active: 1,
        per_page: 100,
      };
      
      if (searchQuery) params.search = searchQuery;
      if (selectedType) params.product_type_id = selectedType;

      const [productsRes, typesRes] = await Promise.all([
        kasirService.getProducts(params),
        kasirService.getProductTypes(),
      ]);

      setProducts(productsRes.data.data || []);
      setProductTypes(typesRes.data || []);
    } catch (error) {
      console.error('Fetch data error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add to cart (silent - no auto popup!)
  const addToCart = (product, quantity = 1) => {
    const existingItem = cart.find((item) => item.product_id === product.id);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          product_id: product.id,
          product,
          quantity,
        },
      ]);
    }
    
    // Show toast notification
    setToastMessage(`${product.name} ditambahkan`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  // Update cart quantity
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart(
      cart.map((item) =>
        item.product_id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Remove from cart
  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.product_id !== productId));
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    setPaidAmount('');
    setShowCartDrawer(false);
  };

  // Calculate totals
  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      return total + item.product.price_per_unit * item.quantity;
    }, 0);
  };

  const total = calculateTotal();
  const change = paidAmount ? parseFloat(paidAmount) - total : 0;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Handle checkout
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Keranjang kosong!');
      return;
    }
    setShowPaymentModal(true);
  };

  // Handle payment
  const handlePayment = async () => {
    if (paymentMethod === 'cash' && parseFloat(paidAmount) < total) {
      alert('Uang tidak cukup!');
      return;
    }

    setCheckoutLoading(true);

    try {
      const transactionData = {
        items: cart.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
        payment_method: paymentMethod,
        paid_amount: paymentMethod === 'cash' ? parseFloat(paidAmount) : total,
      };

      const response = await kasirService.createTransaction(transactionData);
      
      setLastTransaction(response.data);
      setShowPaymentModal(false);
      setShowReceiptModal(true);
      clearCart();
    } catch (error) {
      alert(error.response?.data?.message || 'Checkout gagal!');
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Print receipt
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="relative pb-24 lg:pb-0">
      {/* Main Content - Full Width */}
      <div className="lg:flex lg:gap-6">
        {/* Products Section - Full on Mobile, Left on Desktop */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden lg:h-[calc(100vh-140px)]">
          {/* Search & Filter */}
          <div className="p-4 border-b border-gray-200 space-y-3 sticky top-0 bg-white z-10">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari produk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-3 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
              <button
                onClick={() => setSelectedType('')}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedType === ''
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Semua
              </button>
              {productTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedType === type.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="overflow-y-auto p-4 lg:h-[calc(100%-130px)]">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading products...</p>
                </div>
              </div>
            ) : products.length === 0 ? (
              <div className="flex items-center justify-center h-64 text-gray-500">
                Produk tidak ditemukan
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-gray-50 rounded-xl p-3 md:p-4 hover:shadow-lg transition-all cursor-pointer border border-gray-200 active:scale-95"
                    onClick={() => {
                      if (product.unit === 'ons') {
                        const weight = prompt(
                          `Pilih berat untuk ${product.name}:\n\n1 = 1 ons\n2.5 = 1/4 kg\n5 = 1/2 kg\n10 = 1 kg\n\nMasukkan angka:`,
                          '1'
                        );
                        if (weight && parseFloat(weight) > 0) {
                          addToCart(product, parseFloat(weight));
                        }
                      } else {
                        addToCart(product, 1);
                      }
                    }}
                  >
                    <div className="aspect-square bg-white rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                      {product.image_url ? (
                        <img
                          src={`http://localhost:8000${product.image_url}`}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      )}
                    </div>
                    <h3 className="font-medium text-sm md:text-base text-gray-900 truncate mb-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-gray-500 mb-2">
                      Stok: {formatNumber(product.current_stock)} {product.unit}
                    </p>
                    <p className="text-sm md:text-base font-bold text-blue-600">
                      {formatCurrency(product.price_per_unit)}
                      <span className="text-xs text-gray-500">/{product.unit}</span>
                    </p>
                    {product.unit === 'ons' && (
                      <span className="inline-block mt-2 text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded">
                        Timbangan
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Cart - Side Panel (Hidden on Mobile) */}
        <div className="hidden lg:block w-96 shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[calc(100vh-140px)] flex flex-col sticky top-0">
            <div className="p-4 border-b border-gray-200 bg-linear-to-r from-blue-500 to-purple-600">
              <h2 className="text-xl font-bold text-white">Keranjang</h2>
              <p className="text-sm text-blue-100">{cart.length} item</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                  <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p>Keranjang kosong</p>
                </div>
              ) : (
                cart.map((item) => (
                  <CartItem
                    key={item.product_id}
                    item={item}
                    updateQuantity={updateQuantity}
                    removeFromCart={removeFromCart}
                  />
                ))
              )}
            </div>

            <div className="border-t border-gray-200 p-4 space-y-3">
              <div className="flex justify-between text-lg">
                <span className="font-medium text-gray-700">Total:</span>
                <span className="font-bold text-gray-900">{formatCurrency(total)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={clearCart}
                  disabled={cart.length === 0}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                  className="flex-1 bg-linear-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Cart Summary Bar (Sticky Bottom - ShopeeFood Style) */}
      {cart.length > 0 && (
        <div
          onClick={() => setShowCartDrawer(true)}
          className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-30 cursor-pointer active:bg-gray-50 transition-colors"
        >
          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {/* Cart Icon with Badge */}
                <div className="relative">
                  <div className="w-12 h-12 bg-linear-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {cart.length}
                    </span>
                  </div>
                </div>
                
                {/* Price Info */}
                <div>
                  <p className="text-xs text-gray-500">{totalItems} item</p>
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(total)}</p>
                </div>
              </div>

              {/* Arrow Button */}
              <div className="flex items-center space-x-2 bg-linear-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg">
                <span className="font-medium text-sm">Lihat Cart</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Cart Drawer */}
      {showCartDrawer && (
        <>
          {/* Backdrop */}
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 animate-fade-in"
            onClick={() => setShowCartDrawer(false)}
          ></div>

          {/* Drawer */}
          <div className="lg:hidden fixed inset-x-0 bottom-0 bg-white rounded-t-3xl shadow-2xl z-50 max-h-[80vh] flex flex-col animate-slide-in">
            {/* Drawer Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
            </div>

            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Keranjang Belanja</h2>
                <p className="text-sm text-gray-500">{cart.length} item</p>
              </div>
              <button
                onClick={() => setShowCartDrawer(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map((item) => (
                <CartItem
                  key={item.product_id}
                  item={item}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                />
              ))}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-4 space-y-3 bg-gray-50">
              <div className="flex justify-between text-lg">
                <span className="font-medium text-gray-700">Total:</span>
                <span className="font-bold text-gray-900 text-xl">{formatCurrency(total)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={clearCart}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium active:bg-gray-300 transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={() => {
                    setShowCartDrawer(false);
                    handleCheckout();
                  }}
                  className="flex-1 bg-linear-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-medium active:scale-95 transition-transform"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Payment Modal (Reuse yang lama) */}
      {showPaymentModal && (
        <PaymentModal
          total={total}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          paidAmount={paidAmount}
          setPaidAmount={setPaidAmount}
          change={change}
          checkoutLoading={checkoutLoading}
          handlePayment={handlePayment}
          setShowPaymentModal={setShowPaymentModal}
        />
      )}

      {/* Receipt Modal (Reuse yang lama) */}
      {showReceiptModal && lastTransaction && (
        <ReceiptModal
          lastTransaction={lastTransaction}
          setShowReceiptModal={setShowReceiptModal}
          setLastTransaction={setLastTransaction}
          handlePrint={handlePrint}
        />
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-fade-in">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Cart Item Component
function CartItem({ item, updateQuantity, removeFromCart }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-medium text-sm text-gray-900">{item.product.name}</h3>
          <p className="text-xs text-gray-500">
            {formatCurrency(item.product.price_per_unit)} / {item.product.unit}
          </p>
        </div>
        <button
          onClick={() => removeFromCart(item.product_id)}
          className="text-red-500 hover:text-red-700 p-1"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => updateQuantity(item.product_id, item.quantity - (item.product.unit === 'ons' ? 1 : 1))}
            className="w-8 h-8 bg-gray-200 rounded-lg hover:bg-gray-300 active:scale-95 flex items-center justify-center font-bold text-lg transition-all"
          >
            −
          </button>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => updateQuantity(item.product_id, parseFloat(e.target.value) || 0)}
            className="w-16 text-center border border-gray-300 rounded-lg py-1.5 font-medium"
            step={item.product.unit === 'ons' ? '0.5' : '1'}
            min="0"
          />
          <button
            onClick={() => updateQuantity(item.product_id, item.quantity + (item.product.unit === 'ons' ? 1 : 1))}
            className="w-8 h-8 bg-gray-200 rounded-lg hover:bg-gray-300 active:scale-95 flex items-center justify-center font-bold text-lg transition-all"
          >
            +
          </button>
          <span className="text-xs text-gray-500">{item.product.unit}</span>
        </div>

        <p className="font-bold text-gray-900">
          {formatCurrency(item.product.price_per_unit * item.quantity)}
        </p>
      </div>
    </div>
  );
}

// Payment Modal Component
function PaymentModal({ total, paymentMethod, setPaymentMethod, paidAmount, setPaidAmount, change, checkoutLoading, handlePayment, setShowPaymentModal }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 no-print">
      <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4 animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-900">Pembayaran</h2>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Total Belanja:</p>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(total)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setPaymentMethod('cash')}
                className={`py-3 rounded-lg font-medium transition-colors ${
                  paymentMethod === 'cash'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Cash
              </button>
              <button
                onClick={() => setPaymentMethod('transfer')}
                className={`py-3 rounded-lg font-medium transition-colors ${
                  paymentMethod === 'transfer'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Transfer
              </button>
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Uang Dibayar
              </label>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                autoFocus
              />
              {paidAmount && change >= 0 && (
                <div className="mt-2 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600">Kembalian:</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(change)}</p>
                </div>
              )}
              {paidAmount && change < 0 && (
                <p className="mt-2 text-sm text-red-600">Uang tidak cukup!</p>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4">
          <button
            onClick={() => setShowPaymentModal(false)}
            disabled={checkoutLoading}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handlePayment}
            disabled={checkoutLoading || (paymentMethod === 'cash' && (!paidAmount || change < 0))}
            className="flex-1 bg-linear-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
          >
            {checkoutLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              'Bayar'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// Receipt Modal Component
function ReceiptModal({ lastTransaction, setShowReceiptModal, setLastTransaction, handlePrint }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4 animate-fade-in">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Transaksi Berhasil!</h2>
          <p className="text-gray-600">Kode: {lastTransaction.transaction_code}</p>
        </div>

        <div className="border-t border-b border-gray-200 py-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Total:</span>
            <span className="font-bold">{formatCurrency(lastTransaction.total_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Dibayar:</span>
            <span className="font-bold">{formatCurrency(lastTransaction.paid_amount)}</span>
          </div>
          {lastTransaction.change_amount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Kembalian:</span>
              <span className="font-bold">{formatCurrency(lastTransaction.change_amount)}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setShowReceiptModal(false);
              setLastTransaction(null);
            }}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Print
          </button>
        </div>
      </div>
    </div>
  );
}

export default Kasir;