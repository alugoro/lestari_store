import api from './api';

const userService = {
  // Get all users with filters
  getUsers: async (params = {}) => {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  },

  // Get single user detail
  getUser: async (id) => {
    try {
      const response = await api.get(`/admin/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get user error:', error);
      throw error;
    }
  },

  // Create new user
  createUser: async (data) => {
    try {
      const response = await api.post('/admin/users', data);
      return response.data;
    } catch (error) {
      console.error('Create user error:', error);
      throw error;
    }
  },

  // Update user
  updateUser: async (id, data) => {
    try {
      const response = await api.put(`/admin/users/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  // Delete user
  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/admin/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },

  // Toggle user status
  toggleUserStatus: async (id) => {
    try {
      const response = await api.patch(`/admin/users/${id}/toggle-status`);
      return response.data;
    } catch (error) {
      console.error('Toggle user status error:', error);
      throw error;
    }
  },

  // Get user roles
  getUserRoles: async () => {
    try {
      const response = await api.get('/admin/users/roles');
      return response.data;
    } catch (error) {
      console.error('Get user roles error:', error);
      throw error;
    }
  },

  // Get user statistics
  getUserStatistics: async () => {
    try {
      const response = await api.get('/admin/users/statistics');
      return response.data;
    } catch (error) {
      console.error('Get user statistics error:', error);
      throw error;
    }
  },
};

export default userService;