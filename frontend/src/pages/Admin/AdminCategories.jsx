
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/admin/AdminDashboard.css';
import '../../styles/admin/AdminCategories.css';

const API_URL = 'http://localhost:5000/api/admin/categories';

const emptyCategory = {
  name: '',
  type: 'FLOWER_TYPE',
  isActive: true,
  sortOrder: 0,
};

function AdminCategories() {
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  const token = localStorage.getItem('adminToken');

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyCategory);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch categories.');
      }

      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }

    fetchCategories();
  }, []);

  const flowerCategories = categories.filter(
    (category) => category.type === 'FLOWER_TYPE'
  );

  const occasionCategories = categories.filter(
    (category) => category.type === 'OCCASION'
  );

  const activeCategories = categories.filter(
    (category) => category.isActive
  );

  const inactiveCategories = categories.filter(
    (category) => !category.isActive
  );

  const filteredCategories = categories
    .filter((category) => {
      const matchesSearch = category.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType =
        typeFilter === 'ALL' || category.type === typeFilter;

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && category.isActive) ||
        (statusFilter === 'INACTIVE' && !category.isActive);

      return matchesSearch && matchesType && matchesStatus;
    })
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        a.name.localeCompare(b.name)
    );

  const openAddForm = () => {
    setEditingId(null);
    setFormData({ ...emptyCategory });
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);

    setFormData({
      name: category.name,
      type: category.type,
      isActive: category.isActive ?? true,
      sortOrder: category.sortOrder ?? 0,
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === 'sortOrder'
          ? value
          : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            type: formData.type,
            isActive: formData.isActive,
            sortOrder: Number(formData.sortOrder) || 0,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save category.');
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ ...emptyCategory });

      setSuccess(
        data.message ||
          (editingId
            ? 'Category updated successfully!'
            : 'Category created successfully!')
      );

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (category) => {
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/${category.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isActive: !category.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update category status.');
      }

      setSuccess(
        data.message ||
          `${category.name} is now ${category.isActive ? 'inactive' : 'active'}.`
      );

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (category) => {
    const productCount = category._count?.products || 0;

    if (productCount > 0) {
      setError(
        `Cannot delete "${category.name}" because it has ${productCount} assigned product(s). Deactivate it instead if you want to hide it.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${category.name}"?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/${category.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete category.');
      }

      setSuccess(data.message || 'Category deleted successfully!');
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    window.location.href = '/';
  };

  return (
    <div className="admin-layout admin-categories-page">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>✿</span>
          <h2>Indian Garden</h2>
          <p>ADMIN PANEL</p>
        </div>

        <nav className="admin-navigation">
          <Link to="/admin/dashboard">
            <span>▦</span> Dashboard
          </Link>
          <Link to="/admin/orders">
            <span>♧</span> Orders
          </Link>
          <Link to="/admin/products">
            <span>❀</span> Products
          </Link>
          <Link to="/admin/customers">
            <span>♙</span> Customers
          </Link>
          <Link to="/admin/categories" className="active">
            <span>✿</span> Categories
          </Link>
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main admin-categories-main">
        <header className="admin-topbar">
          <div>
            <h1>Categories</h1>
            <p>Organise your flowers and special occasions.</p>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">✿</div>
            <div>
              <strong>{admin.name || 'Administrator'}</strong>
              <span>Store Administrator</span>
            </div>
          </div>
        </header>

        <section className="categories-overview">
          <div>
            <span>YOUR COLLECTION</span>
            <h2>Every occasion deserves a bloom.</h2>
            <p>
              Create, organise and control the visibility of your store
              sections.
            </p>
          </div>
          <div className="categories-overview-flower">🌸</div>
        </section>

        <section className="categories-summary">
          <div className="category-summary-card">
            <span>Total Categories</span>
            <strong>{categories.length}</strong>
          </div>
          <div className="category-summary-card">
            <span>Flower Types</span>
            <strong>{flowerCategories.length}</strong>
          </div>
          <div className="category-summary-card">
            <span>Occasions</span>
            <strong>{occasionCategories.length}</strong>
          </div>
          <div className="category-summary-card">
            <span>Active Sections</span>
            <strong>{activeCategories.length}</strong>
          </div>
          <div className="category-summary-card">
            <span>Inactive Sections</span>
            <strong>{inactiveCategories.length}</strong>
          </div>
        </section>

        <section className="categories-toolbar">
          <div>
            <h2>Manage Categories</h2>
            <p>{categories.length} categories in your collection</p>
          </div>

          <button className="add-category-button" onClick={openAddForm}>
            + Add Category
          </button>
        </section>

        {error && <p className="categories-message error">{error}</p>}
        {success && <p className="categories-message success">{success}</p>}

        <section className="categories-filters">
          <input
            type="search"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="ALL">All Categories</option>
            <option value="FLOWER_TYPE">Flower Types</option>
            <option value="OCCASION">Occasions</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </section>

        {loading ? (
          <div className="categories-empty">Loading categories...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="categories-empty">
            <span>✿</span>
            <h3>No categories found</h3>
            <p>Add a category or change your search and filters.</p>
          </div>
        ) : (
          <section className="admin-category-grid">
            {filteredCategories.map((category) => (
              <article className="admin-category-card" key={category.id}>
                <div className="category-card-top">
                  <div className="category-card-icon">
                    {category.type === 'FLOWER_TYPE' ? '🌷' : '🎁'}
                  </div>

                  <span
                    className={
                      category.type === 'FLOWER_TYPE'
                        ? 'category-type flower-type'
                        : 'category-type occasion-type'
                    }
                  >
                    {category.type === 'FLOWER_TYPE'
                      ? 'Flower Type'
                      : 'Occasion'}
                  </span>
                </div>

                <h3>{category.name}</h3>

                <p className="category-product-count">
                  {category._count?.products || 0}{' '}
                  {(category._count?.products || 0) === 1
                    ? 'product'
                    : 'products'}{' '}
                  assigned
                </p>

                <div className="category-card-meta">
                  <span>
                    Display order: <strong>{category.sortOrder ?? 0}</strong>
                  </span>

                  <span
                    className={
                      category.isActive
                        ? 'category-status active'
                        : 'category-status inactive'
                    }
                  >
                    {category.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="category-card-actions">
                  <button
                    className="edit-category-button"
                    onClick={() => openEditForm(category)}
                  >
                    Edit
                  </button>

                  <button
                    className="toggle-category-button"
                    onClick={() => handleToggleStatus(category)}
                  >
                    {category.isActive ? 'Deactivate' : 'Activate'}
                  </button>

                  <button
                    className="delete-category-button"
                    onClick={() => handleDelete(category)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {showForm && (
        <div className="category-modal-backdrop">
          <section className="category-modal">
            <div className="category-modal-header">
              <div>
                <span>INDIAN GARDEN</span>
                <h2>
                  {editingId ? 'Edit Category' : 'Add New Category'}
                </h2>
              </div>

              <button
                type="button"
                className="close-category-modal"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="category-form-grid">
                <label>
                  Category Name *
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Roses or Birthday"
                    value={formData.name}
                    onChange={handleInputChange}
                    maxLength={80}
                    required
                  />
                </label>

                <label>
                  Category Type *
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="FLOWER_TYPE">Flower Type</option>
                    <option value="OCCASION">Occasion</option>
                  </select>
                </label>

                <label>
                  Display Order
                  <input
                    type="number"
                    name="sortOrder"
                    min="0"
                    step="1"
                    value={formData.sortOrder}
                    onChange={handleInputChange}
                  />
                  <small>Lower numbers appear first.</small>
                </label>

                <label className="category-active-field">
                  <span>Section Visibility</span>
                  <select
                    name="isActive"
                    value={String(formData.isActive)}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        isActive: event.target.value === 'true',
                      }))
                    }
                  >
                    <option value="true">Active — Show on website</option>
                    <option value="false">Inactive — Hide on website</option>
                  </select>
                </label>
              </div>

              <div className="category-form-actions">
                <button
                  type="button"
                  className="cancel-category-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-category-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Category'
                      : 'Save Category'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
