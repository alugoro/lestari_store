import api from './api';

const purchaseService = {
  // Get all purchases
  getPurchases: async (params = {}) => {
    try {
      const response = await api.get('/management/purchases', { params });
      return response.data;
    } catch (error) {
      console.error('Get purchases error:', error);
      throw error;
    }
  },

  // Get single purchase
  getPurchase: async (id) => {
    try {
      const response = await api.get(`/management/purchases/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get purchase error:', error);
      throw error;
    }
  },

  // Create purchase
  createPurchase: async (data) => {
    try {
      const response = await api.post('/management/purchases', data);
      return response.data;
    } catch (error) {
      console.error('Create purchase error:', error);
      throw error;
    }
  },

  // Delete purchase
  deletePurchase: async (id) => {
    try {
      const response = await api.delete(`/management/purchases/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete purchase error:', error);
      throw error;
    }
  },

  // Get stock movements
  getStockMovements: async (params = {}) => {
    try {
      const response = await api.get('/management/stock-movements', { params });
      return response.data;
    } catch (error) {
      console.error('Get stock movements error:', error);
      throw error;
    }
  },

  // Stock adjustment
  stockAdjustment: async (data) => {
    try {
      const response = await api.post('/management/stock-movements/adjustment', data);
      return response.data;
    } catch (error) {
      console.error('Stock adjustment error:', error);
      throw error;
    }
  },

  // Get low stock products
  getLowStock: async (threshold = 10) => {
    try {
      const response = await api.get('/management/stock-movements/low-stock', {
        params: { threshold },
      });
      return response.data;
    } catch (error) {
      console.error('Get low stock error:', error);
      throw error;
    }
  },
};

export default purchaseService;