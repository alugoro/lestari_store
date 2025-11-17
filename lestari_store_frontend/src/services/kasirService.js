import api from './api';

const kasirService = {
  // Get all products
  getProducts: async (params = {}) => {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      console.error('Get products error:', error);
      throw error;
    }
  },

  // Get product types
  getProductTypes: async () => {
    try {
      const response = await api.get('/product-types');
      return response.data;
    } catch (error) {
      console.error('Get product types error:', error);
      throw error;
    }
  },

  // Create transaction (checkout)
  createTransaction: async (data) => {
    try {
      const response = await api.post('/transactions', data);
      return response.data;
    } catch (error) {
      console.error('Create transaction error:', error);
      throw error;
    }
  },
};

export default kasirService;