import { useState, useEffect } from 'react';
import userService from '../../services/usersService';
import ActionDropdown from '../../components/common/ActionDropdown';
import useAnimeReveal from '../../hooks/useAnimeReveal';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    is_active: '',
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 15,
    total: 0,
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'kasir',
    is_active: true,
  });
  const [saving, setSaving] = useState(false);
  const headerRef = useAnimeReveal();
  const statsRef = useAnimeReveal({ translateY: [16, 0], duration: 450 });
  const listRef = useAnimeReveal({ translateY: [24, 0], delayStep: 30, duration: 550 });

  // Fetch users
  useEffect(() => {
    fetchUsers();
  }, [filters, pagination.current_page]);

  // Fetch statistics
  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        page: pagination.current_page,
        per_page: pagination.per_page,
      };
      const response = await userService.getUsers(params);
      setUsers(response.data.data || []);
      setPagination({
        current_page: response.data.current_page,
        per_page: response.data.per_page,
        total: response.data.total,
      });
    } catch (error) {
      console.error('Fetch users error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await userService.getUserStatistics();
      setStatistics(response.data);
    } catch (error) {
      console.error('Fetch statistics error:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, current_page: 1 }); // Reset to page 1
  };

  const handleAddUser = async () => {
    try {
      setSaving(true);
      await userService.createUser(formData);
      setShowAddModal(false);
      resetForm();
      fetchUsers();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal menambah user');
    } finally {
      setSaving(false);
    }
  };

  const handleEditUser = async () => {
    try {
      setSaving(true);
      await userService.updateUser(selectedUser.id, formData);
      setShowEditModal(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal update user');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Yakin hapus user ini?')) return;
    try {
      await userService.deleteUser(id);
      fetchUsers();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal hapus user');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await userService.toggleUserStatus(id);
      fetchUsers();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal toggle status');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
      role: 'kasir',
      is_active: true,
    });
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      password_confirmation: '',
      role: user.role,
      is_active: user.is_active,
    });
    setShowEditModal(true);
  };

  const totalPages = Math.ceil(pagination.total / pagination.per_page);

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div ref={headerRef} className="mb-4 opacity-0">
          <h1 className="text-4xl font-bold bg-linear-to-r from-gray-800 via-blue-700 to-purple-700 bg-clip-text text-transparent mb-2">Manajemen User</h1>
          <p className="text-gray-600 text-lg">Kelola pengguna sistem</p>
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6 opacity-0">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Total Users</h3>
              <p className="text-3xl font-bold bg-linear-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">{statistics.total_users}</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Active Users</h3>
              <p className="text-3xl font-bold bg-linear-to-r from-green-600 to-emerald-700 bg-clip-text text-transparent">{statistics.active_users}</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Inactive Users</h3>
              <p className="text-3xl font-bold bg-linear-to-r from-red-600 to-red-700 bg-clip-text text-transparent">{statistics.inactive_users}</p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <h3 className="text-sm font-medium text-gray-600 mb-2">By Role</h3>
              <div className="space-y-1 text-sm">
                <p className="text-gray-700"><span className="font-semibold">Admin:</span> {statistics.by_role.admin}</p>
                <p className="text-gray-700"><span className="font-semibold">Owner:</span> {statistics.by_role.owner}</p>
                <p className="text-gray-700"><span className="font-semibold">Kasir:</span> {statistics.by_role.kasir}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters and Add Button */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-gray-200/50 mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex space-x-4">
            <input
              type="text"
              placeholder="Cari nama atau email..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filters.role}
              onChange={(e) => handleFilterChange('role', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Semua Role</option>
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
              <option value="kasir">Kasir</option>
            </select>
            <select
              value={filters.is_active}
              onChange={(e) => handleFilterChange('is_active', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Semua Status</option>
              <option value="1">Aktif</option>
              <option value="0">Nonaktif</option>
            </select>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-linear-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-300"
          >
            + Tambah User
          </button>
        </div>

        {/* Users Table */}
        <div ref={listRef} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden opacity-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user) => {
                    const userActions = [
                      {
                        label: 'Edit User',
                        onClick: () => openEditModal(user),
                      },
                      {
                        label: 'Hapus User',
                        onClick: () => handleDeleteUser(user.id),
                        danger: true,
                      },
                    ];
                    return (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{user.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{user.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-500 capitalize">{user.role}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleToggleStatus(user.id)}
                              className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                                user.is_active
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : 'bg-red-50 text-red-700 border-red-200'
                              }`}
                              title={user.is_active ? 'Nonaktifkan user' : 'Aktifkan user'}
                              aria-label={user.is_active ? 'Nonaktifkan user' : 'Aktifkan user'}
                            >
                              {user.is_active ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                            <span
                              className={`text-xs font-semibold ${
                                user.is_active ? 'text-green-600' : 'text-red-600'
                              }`}
                            >
                              {user.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <ActionDropdown
                            label="Actions"
                            actions={userActions}
                            size="sm"
                            variant="primary"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-500">
            Menampilkan {users.length} dari {pagination.total} users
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

        {/* Add User Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
              <h2 className="text-2xl font-bold">Tambah User Baru</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Nama"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="kasir">Kasir</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                </select>
                <input
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="password"
                  placeholder="Konfirmasi Password"
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddUser}
                  disabled={saving}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit User Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
              <h2 className="text-2xl font-bold">Edit User</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Nama"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="kasir">Kasir</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                </select>
                <input
                  type="password"
                  placeholder="Password Baru (kosongkan jika tidak diubah)"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="password"
                  placeholder="Konfirmasi Password Baru"
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg"
                >
                  Batal
                </button>
                <button
                  onClick={handleEditUser}
                  disabled={saving}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg disabled:opacity-50"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Users;