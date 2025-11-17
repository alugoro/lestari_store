import { useState, useEffect } from 'react';
import reportService from '../../services/reportService';
import { formatCurrency, formatNumber, formatDate } from '../../utils/formatCurrency';
import * as XLSX from 'xlsx';

function Reports() {
  const [activeView, setActiveView] = useState('daily'); // daily, monthly, custom
  const [loading, setLoading] = useState(false);

  // Daily reports
  const [dailyReports, setDailyReports] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Monthly summary
  const [monthlySummary, setMonthlySummary] = useState(null);

  // Custom range
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [rangeSummary, setRangeSummary] = useState(null);

  // Fetch data based on active view
  useEffect(() => {
    if (activeView === 'daily') {
      fetchDailyReports();
    } else if (activeView === 'monthly') {
      fetchMonthlySummary();
    }
  }, [activeView, selectedMonth, selectedYear]);

  // Fetch daily reports
  const fetchDailyReports = async () => {
    try {
      setLoading(true);
      const response = await reportService.getDailyReports({
        month: selectedMonth,
        year: selectedYear,
        per_page: 31,
      });
      setDailyReports(response.data.data || []);
    } catch (error) {
      console.error('Fetch daily reports error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch monthly summary
  const fetchMonthlySummary = async () => {
    try {
      setLoading(true);
      const response = await reportService.getMonthlySummary(selectedMonth, selectedYear);
      setMonthlySummary(response.data);
    } catch (error) {
      console.error('Fetch monthly summary error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch custom range
  const handleFetchRange = async () => {
    if (!startDate || !endDate) {
      alert('Pilih tanggal mulai dan akhir!');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      alert('Tanggal mulai tidak boleh lebih besar dari tanggal akhir!');
      return;
    }

    try {
      setLoading(true);
      const response = await reportService.getRangeSummary(startDate, endDate);
      setRangeSummary(response.data);
    } catch (error) {
      console.error('Fetch range summary error:', error);
      alert('Gagal mengambil data!');
    } finally {
      setLoading(false);
    }
  };

  // Export to Excel
  const handleExportExcel = (data, filename) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  // Export daily reports
  const exportDailyReports = () => {
    const data = dailyReports.map((report) => ({
      Tanggal: formatDate(report.report_date),
      'Total Penjualan': report.total_sales,
      'Total Profit': report.total_profit,
      'Jumlah Transaksi': report.transaction_count,
      Cash: report.cash_amount,
      Transfer: report.transfer_amount,
    }));

    handleExportExcel(
      data,
      `Laporan_Harian_${selectedMonth}_${selectedYear}`
    );
  };

  // Export monthly summary
  const exportMonthlySummary = () => {
    if (!monthlySummary) return;

    const data = [
      {
        Periode: `${getMonthName(selectedMonth)} ${selectedYear}`,
        'Total Hari': monthlySummary.total_days,
        'Total Penjualan': monthlySummary.total_sales,
        'Total Profit': monthlySummary.total_profit,
        'Total Transaksi': monthlySummary.total_transactions,
        'Rata-rata Penjualan Harian': monthlySummary.average_daily_sales,
        'Rata-rata Profit Harian': monthlySummary.average_daily_profit,
        'Total Cash': monthlySummary.cash_total,
        'Total Transfer': monthlySummary.transfer_total,
      },
    ];

    handleExportExcel(
      data,
      `Ringkasan_Bulanan_${selectedMonth}_${selectedYear}`
    );
  };

  // Export custom range
  const exportRangeSummary = () => {
    if (!rangeSummary) return;

    const data = rangeSummary.daily_breakdown.map((report) => ({
      Tanggal: formatDate(report.report_date),
      'Total Penjualan': report.total_sales,
      'Total Profit': report.total_profit,
      'Jumlah Transaksi': report.transaction_count,
      Cash: report.cash_amount,
      Transfer: report.transfer_amount,
    }));

    handleExportExcel(
      data,
      `Laporan_${startDate}_sampai_${endDate}`
    );
  };

  const months = [
    { value: 1, label: 'Januari' },
    { value: 2, label: 'Februari' },
    { value: 3, label: 'Maret' },
    { value: 4, label: 'April' },
    { value: 5, label: 'Mei' },
    { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' },
    { value: 8, label: 'Agustus' },
    { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' },
    { value: 11, label: 'November' },
    { value: 12, label: 'Desember' },
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  const getMonthName = (month) => {
    return months.find((m) => m.value === parseInt(month))?.label || '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Laporan Keuangan</h1>
          <p className="text-sm text-gray-600 mt-1">Lihat dan download laporan penjualan</p>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-thin border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveView('daily')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeView === 'daily'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Laporan Harian
        </button>
        <button
          onClick={() => setActiveView('monthly')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeView === 'monthly'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Ringkasan Bulanan
        </button>
        <button
          onClick={() => setActiveView('custom')}
          className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeView === 'custom'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Custom Period
        </button>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {/* Daily Reports */}
        {activeView === 'daily' && (
          <>
            {/* Filter */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex gap-3 flex-wrap">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {months.map((month) => (
                      <option key={month.value} value={month.value}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={exportDailyReports}
                  disabled={dailyReports.length === 0}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {/* Table */}
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : dailyReports.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
                Belum ada laporan untuk bulan ini
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tanggal</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total Penjualan</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total Profit</th>
                        <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Transaksi</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Cash</th>
                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Transfer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dailyReports.map((report) => (
                        <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <p className="text-sm font-medium text-gray-900">{formatDate(report.report_date)}</p>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <p className="text-sm font-medium text-gray-900">{formatCurrency(report.total_sales)}</p>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <p className="text-sm font-medium text-green-600">{formatCurrency(report.total_profit)}</p>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <p className="text-sm text-gray-600">{formatNumber(report.transaction_count)}</p>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <p className="text-sm text-gray-600">{formatCurrency(report.cash_amount)}</p>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <p className="text-sm text-gray-600">{formatCurrency(report.transfer_amount)}</p>
                          </td>
                        </tr>
                      ))}
                      {/* Total Row */}
                      <tr className="bg-gray-50 font-bold">
                        <td className="py-3 px-4 text-sm">TOTAL</td>
                        <td className="py-3 px-4 text-right text-sm">
                          {formatCurrency(dailyReports.reduce((sum, r) => sum + parseFloat(r.total_sales), 0))}
                        </td>
                        <td className="py-3 px-4 text-right text-sm text-green-600">
                          {formatCurrency(dailyReports.reduce((sum, r) => sum + parseFloat(r.total_profit), 0))}
                        </td>
                        <td className="py-3 px-4 text-center text-sm">
                          {formatNumber(dailyReports.reduce((sum, r) => sum + r.transaction_count, 0))}
                        </td>
                        <td className="py-3 px-4 text-right text-sm">
                          {formatCurrency(dailyReports.reduce((sum, r) => sum + parseFloat(r.cash_amount), 0))}
                        </td>
                        <td className="py-3 px-4 text-right text-sm">
                          {formatCurrency(dailyReports.reduce((sum, r) => sum + parseFloat(r.transfer_amount), 0))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Monthly Summary */}
        {activeView === 'monthly' && (
          <>
            {/* Filter */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex gap-3 flex-wrap">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {months.map((month) => (
                      <option key={month.value} value={month.value}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={exportMonthlySummary}
                  disabled={!monthlySummary}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : !monthlySummary ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
                Belum ada data untuk bulan ini
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Penjualan</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(monthlySummary.total_sales)}</p>
                  <p className="text-xs text-gray-500 mt-2">{monthlySummary.total_days} hari</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Profit</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(monthlySummary.total_profit)}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {((monthlySummary.total_profit / monthlySummary.total_sales) * 100).toFixed(1)}% margin
                  </p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <p className="text-sm text-gray-600 mb-1">Rata-rata Harian</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(monthlySummary.average_daily_sales)}</p>
                  <p className="text-xs text-gray-500 mt-2">penjualan per hari</p>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Transaksi</p>
                  <p className="text-2xl font-bold text-gray-900">{formatNumber(monthlySummary.total_transactions)}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Avg: {(monthlySummary.total_transactions / monthlySummary.total_days).toFixed(1)}/hari
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Custom Range */}
        {activeView === 'custom' && (
          <>
            {/* Filter */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                <div className="flex-1 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Tanggal Akhir</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleFetchRange}
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {loading ? 'Loading...' : 'Tampilkan'}
                </button>
                {rangeSummary && (
                  <button
                    onClick={exportRangeSummary}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>Export</span>
                  </button>
                )}
              </div>
            </div>

            {/* Summary */}
            {rangeSummary && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <p className="text-sm text-gray-600 mb-1">Total Penjualan</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(rangeSummary.total_sales)}</p>
                    <p className="text-xs text-gray-500 mt-2">{rangeSummary.total_days} hari</p>
                  </div>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <p className="text-sm text-gray-600 mb-1">Total Profit</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(rangeSummary.total_profit)}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {((rangeSummary.total_profit / rangeSummary.total_sales) * 100).toFixed(1)}% margin
                    </p>
                  </div>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <p className="text-sm text-gray-600 mb-1">Rata-rata Harian</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(rangeSummary.average_daily_sales)}</p>
                    <p className="text-xs text-gray-500 mt-2">penjualan per hari</p>
                  </div>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <p className="text-sm text-gray-600 mb-1">Total Transaksi</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(rangeSummary.total_transactions)}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Avg: {(rangeSummary.total_transactions / rangeSummary.total_days).toFixed(1)}/hari
                    </p>
                  </div>
                </div>

                {/* Daily Breakdown Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tanggal</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total Penjualan</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total Profit</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Transaksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rangeSummary.daily_breakdown.map((report) => (
                          <tr key={report.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <p className="text-sm font-medium text-gray-900">{formatDate(report.report_date)}</p>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <p className="text-sm font-medium text-gray-900">{formatCurrency(report.total_sales)}</p>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <p className="text-sm font-medium text-green-600">{formatCurrency(report.total_profit)}</p>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <p className="text-sm text-gray-600">{formatNumber(report.transaction_count)}</p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Reports;