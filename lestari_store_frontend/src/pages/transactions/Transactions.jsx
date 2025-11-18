import { useState, useEffect } from 'react';
import transactionService from '../../services/transactionsService';
import { formatCurrency, formatNumber } from '../../utils/formatCurrency';

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    start_date: '',
    end_date: '',
    user_id: '',
    payment_method: '',
    today: false,
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 15,
    total: 0,
  });
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Fetch transactions
  useEffect(() => {
    fetchTransactions();
  }, [filters, pagination.current_page]);

  // Fetch summary
  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchTransactions = async () => {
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
      if (filters.start_date && filters.start_date !== '') {
        params.start_date = filters.start_date;
      }
      if (filters.end_date && filters.end_date !== '') {
        params.end_date = filters.end_date;
      }
      if (filters.user_id && filters.user_id !== '') {
        params.user_id = filters.user_id;
      }
      if (filters.payment_method && filters.payment_method !== '') {
        params.payment_method = filters.payment_method;
      }
      if (filters.today) {
        params.today = true;
      }
      
      const response = await transactionService.getTransactions(params);
      setTransactions(response.data.data || []);
      setPagination({
        current_page: response.data.current_page,
        per_page: response.data.per_page,
        total: response.data.total,
      });
    } catch (error) {
      console.error('Fetch transactions error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await transactionService.getTodaySummary();
      setSummary(response.data);
    } catch (error) {
      console.error('Fetch summary error:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, current_page: 1 }); // Reset to page 1
  };

  const handleViewDetail = async (transaction) => {
    try {
      const response = await transactionService.getTransaction(transaction.id);
      setSelectedTransaction(response.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Fetch transaction detail error:', error);
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.per_page);

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-linear-to-r from-gray-800 via-blue-700 to-purple-700 bg-clip-text text-transparent mb-2">Transaksi</h1>
          <p className="text-gray-600 text-lg">Kelola dan pantau semua transaksi toko</p>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Total Transaksi Hari Ini</h3>
              <p className="text-3xl font-bold bg-linear-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">{summary.total_transactions}</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Total Penjualan</h3>
              <p className="text-3xl font-bold bg-linear-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">{formatCurrency(summary.total_sales)}</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Total Profit</h3>
              <p className="text-3xl font-bold bg-linear-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">{formatCurrency(summary.total_profit)}</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Cash vs Transfer</h3>
              <div className="space-y-1 text-sm">
                <p className="text-gray-700"><span className="font-semibold">Cash:</span> {formatCurrency(summary.cash_sales)}</p>
                <p className="text-gray-700"><span className="font-semibold">Transfer:</span> {formatCurrency(summary.transfer_sales)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Cari kode transaksi..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="date"
              placeholder="Tanggal Mulai"
              value={filters.start_date}
              onChange={(e) => handleFilterChange('start_date', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="date"
              placeholder="Tanggal Akhir"
              value={filters.end_date}
              onChange={(e) => handleFilterChange('end_date', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filters.payment_method}
              onChange={(e) => handleFilterChange('payment_method', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Semua Metode</option>
              <option value="cash">Cash</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>
          <div className="mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.today}
                onChange={(e) => handleFilterChange('today', e.target.checked)}
                className="mr-2"
              />
              Hanya Hari Ini
            </label>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kode</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Metode</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{transaction.transaction_code}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{transaction.user?.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{formatCurrency(transaction.total_amount)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 capitalize">{transaction.payment_method}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{new Date(transaction.transaction_date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => handleViewDetail(transaction)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-500">
            Menampilkan {transactions.length} dari {pagination.total} transaksi
          </p>
          <div className="flex space-x-2">
            <button
              disabled={pagination.current_page === 1}
              onClick={() => setPagination({ ...pagination, current_page: pagination.current_page - 1 })}
              className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-1">{pagination.current_page} / {totalPages}</span>
            <button
              disabled={pagination.current_page === totalPages}
              onClick={() => setPagination({ ...pagination, current_page: pagination.current_page + 1 })}
              className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>

        {/* Detail Modal */}
        {showDetailModal && selectedTransaction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">Detail Transaksi: {selectedTransaction.transaction_code}</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <p><strong>User:</strong> {selectedTransaction.user?.name}</p>
                  <p><strong>Total:</strong> {formatCurrency(selectedTransaction.total_amount)}</p>
                  <p><strong>Profit:</strong> {formatCurrency(selectedTransaction.total_profit)}</p>
                  <p><strong>Metode:</strong> {selectedTransaction.payment_method}</p>
                  <p><strong>Dibayar:</strong> {formatCurrency(selectedTransaction.paid_amount)}</p>
                  <p><strong>Kembalian:</strong> {formatCurrency(selectedTransaction.change_amount)}</p>
                </div>
                <h3 className="text-lg font-semibold">Items:</h3>
                <ul className="space-y-2">
                  {selectedTransaction.items?.map((item) => (
                    <li key={item.id} className="border p-2 rounded">
                      {item.product?.name} - {formatNumber(item.quantity)} {item.product?.unit} x {formatCurrency(item.unit_price)} = {formatCurrency(item.subtotal)}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="mt-4 bg-gray-200 text-gray-700 py-2 px-4 rounded hover:bg-gray-300"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Transactions;