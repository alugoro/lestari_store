import api from './api';

const productsService = {
  // Get all products with filters
  getProducts: async (params = {}) => {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      console.error('Get products error:', error);
      throw error;
    }
  },

  // Get single product detail
  getProduct: async (id) => {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get product error:', error);
      throw error;
    }
  },

  // Create new product
  createProduct: async (data) => {
    try {
      const formData = new FormData();
      
      // Append all fields to FormData with proper type conversion
      Object.keys(data).forEach((key) => {
        if (key === 'image' && data[key]) {
          formData.append('image', data[key]);
        } else if (key === 'is_active') {
          // Convert boolean to 1/0 for form data
          formData.append(key, data[key] ? '1' : '0');
        } else if (key === 'product_type_id' || key === 'price_per_unit' || key === 'purchase_price' || key === 'current_stock') {
          // Convert numeric fields - skip if empty string
          if (data[key] !== '' && data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
          }
        } else if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
          // Skip empty strings for other fields
          formData.append(key, data[key]);
        }
      });

      const response = await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Create product error:', error);
      throw error;
    }
  },

  // Update product
  updateProduct: async (id, data) => {
    try {
      const formData = new FormData();
      
      // Append all fields to FormData with proper type conversion
      Object.keys(data).forEach((key) => {
        if (key === 'image' && data[key]) {
          formData.append('image', data[key]);
        } else if (key === 'is_active') {
          // Convert boolean to 1/0 for form data
          formData.append(key, data[key] ? '1' : '0');
        } else if (key === 'product_type_id' || key === 'price_per_unit' || key === 'purchase_price' || key === 'current_stock') {
          // Convert numeric fields - skip if empty string
          if (data[key] !== '' && data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
          }
        } else if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
          // Skip empty strings for other fields
          formData.append(key, data[key]);
        }
      });

      const response = await api.post(`/products/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Update product error:', error);
      throw error;
    }
  },

  // Delete product
  deleteProduct: async (id) => {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete product error:', error);
      throw error;
    }
  },

  // Toggle product status
  toggleProductStatus: async (id) => {
    try {
      const response = await api.patch(`/products/${id}/toggle-status`);
      return response.data;
    } catch (error) {
      console.error('Toggle product status error:', error);
      throw error;
    }
  },
};

export default productsService;

