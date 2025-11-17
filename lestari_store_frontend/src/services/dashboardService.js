import api from './api';

const dashboardService = {
  // Get today's report (realtime)
  getTodayReport: async () => {
    try {
      const response = await api.get('/dashboard/today');
      return response.data;
    } catch (error) {
      console.error('Get today report error:', error);
      throw error;
    }
  },

  // Get today's summary
  getTodaySummary: async () => {
    try {
      const response = await api.get('/transactions/today-summary');
      return response.data;
    } catch (error) {
      console.error('Get today summary error:', error);
      throw error;
    }
  },
};

export default dashboardService;