import api from './api';

const reportService = {
  // Get all daily reports
  getDailyReports: async (params = {}) => {
    try {
      const response = await api.get('/management/reports', { params });
      return response.data;
    } catch (error) {
      console.error('Get daily reports error:', error);
      throw error;
    }
  },

  // Get report by date
  getReportByDate: async (date) => {
    try {
      const response = await api.get(`/management/reports/date/${date}`);
      return response.data;
    } catch (error) {
      console.error('Get report by date error:', error);
      throw error;
    }
  },

  // Get monthly summary
  getMonthlySummary: async (month, year) => {
    try {
      const response = await api.get('/management/reports/monthly-summary', {
        params: { month, year },
      });
      return response.data;
    } catch (error) {
      console.error('Get monthly summary error:', error);
      throw error;
    }
  },

  // Get range summary
  getRangeSummary: async (startDate, endDate) => {
    try {
      const response = await api.get('/management/reports/range-summary', {
        params: { start_date: startDate, end_date: endDate },
      });
      return response.data;
    } catch (error) {
      console.error('Get range summary error:', error);
      throw error;
    }
  },

  // Generate report manually
  generateReport: async (date) => {
    try {
      const response = await api.post('/management/reports/generate', { date });
      return response.data;
    } catch (error) {
      console.error('Generate report error:', error);
      throw error;
    }
  },
};

export default reportService;