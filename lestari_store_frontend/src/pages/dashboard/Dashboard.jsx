import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import dashboardService from '../../services/dashboardService';
import { formatCurrency, formatNumber, formatDateTime } from '../../utils/formatCurrency';
import useAuthStore from '../../stores/authStore';

function Dashboard() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getTodayReport();
      setData(response.data);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Fetch dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchDashboardData();

    // Auto refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const report = data?.report || {};
  const hourlyData = data?.hourly_breakdown || [];
  const recentTransactions = data?.transactions?.slice(0, 5) || [];
  const topProducts = report?.top_products || [];

  // Transform hourly data for chart
  const chartData = hourlyData.map((item) => ({
    jam: `${item.hour}:00`,
    penjualan: parseInt(item.total_sales || 0),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">
            Selamat datang, <span className="font-medium">{user?.name}</span>!
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-xs text-gray-500">
            Update: {formatDateTime(lastUpdate)}
          </div>
          <button
            onClick={fetchDashboardData}
            className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title="Refresh"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Total Penjualan */}
        <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-blue-500/10 border border-gray-200/50 p-6 hover:shadow-xl hover:shadow-blue-500/20 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Total Penjualan</p>
            <p className="text-3xl font-bold bg-linear-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">{formatCurrency(report.total_sales)}</p>
            <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              {formatNumber(report.transaction_count)} transaksi
            </p>
          </div>
        </div>

        {/* Total Profit */}
        <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-green-500/10 border border-gray-200/50 p-6 hover:shadow-xl hover:shadow-green-500/20 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-linear-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Total Profit</p>
            <p className="text-3xl font-bold bg-linear-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">{formatCurrency(report.total_profit)}</p>
            <p className="text-xs text-gray-500 mt-3 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              {report.total_sales > 0 
                ? `${((report.total_profit / report.total_sales) * 100).toFixed(1)}% margin`
                : '0% margin'
              }
            </p>
          </div>
        </div>

        {/* Cash */}
        <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-purple-500/10 border border-gray-200/50 p-6 hover:shadow-xl hover:shadow-purple-500/20 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-linear-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Pembayaran Cash</p>
            <p className="text-3xl font-bold bg-linear-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">{formatCurrency(report.cash_amount)}</p>
          </div>
        </div>

        {/* Transfer */}
        <div className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-orange-500/10 border border-gray-200/50 p-6 hover:shadow-xl hover:shadow-orange-500/20 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-linear-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-110 transition-transform">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Pembayaran Transfer</p>
            <p className="text-3xl font-bold bg-linear-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">{formatCurrency(report.transfer_amount)}</p>
          </div>
        </div>
      </div>

      {/* Chart & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Penjualan per Jam Chart */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-shadow">
          <h2 className="text-xl font-bold bg-linear-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent mb-6">Penjualan per Jam (Hari Ini)</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="jam" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  labelStyle={{ color: '#000' }}
                />
                <Bar dataKey="penjualan" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              Belum ada transaksi hari ini
            </div>
          )}
        </div>

        {/* Top 5 Products */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-shadow">
          <h2 className="text-xl font-bold bg-linear-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent mb-6">Top 5 Produk</h2>
          {topProducts.length > 0 ? (
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-orange-600' :
                    'bg-gray-300'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatNumber(product.total_quantity)} {product.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">{formatCurrency(product.total_sales)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-gray-500">
              Belum ada data
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold bg-linear-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent">Transaksi Terbaru</h2>
          <Link
            to="/transactions"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Lihat Semua →
          </Link>
        </div>
        
        {recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Kode Transaksi</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Waktu</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Kasir</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Profit</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Metode</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((trx) => (
                  <tr key={trx.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium text-gray-900">{trx.transaction_code}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-600">
                        {new Date(trx.transaction_date).toLocaleTimeString('id-ID', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-600">{trx.user?.name}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="text-sm font-medium text-gray-900">{formatCurrency(trx.total_amount)}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="text-sm font-medium text-green-600">{formatCurrency(trx.total_profit)}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        trx.payment_method === 'cash' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {trx.payment_method === 'cash' ? 'Cash' : 'Transfer'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[200px] text-gray-500">
            Belum ada transaksi hari ini
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;