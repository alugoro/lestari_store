import api from './api';

const transactionService = {
  // Get all transactions with filters
  getTransactions: async (params = {}) => {
    try {
      const response = await api.get('/transactions', { params });
      return response.data;
    } catch (error) {
      console.error('Get transactions error:', error);
      throw error;
    }
  },

  // Get single transaction detail
  getTransaction: async (id) => {
    try {
      const response = await api.get(`/transactions/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get transaction error:', error);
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

export default transactionService;