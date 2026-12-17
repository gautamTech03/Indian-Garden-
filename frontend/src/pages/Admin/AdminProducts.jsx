
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/admin/AdminDashboard.css';
import '../../styles/admin/AdminProducts.css';

const API_URL = 'http://localhost:5000/api/admin/products';
const CATEGORY_API = 'http://localhost:5000/api/admin/categories';

// Temporary fallback until the existing flower categories are seeded.
const fallbackFlowerCategories = [
  'Roses',
  'Lilies',
  'Orchids',
  'Tulips',
  'Sunflowers',
  'Carnations',
  'Mixed Bouquets',
];

const emptyProduct = {
  id: '',
  name: '',
  category: 'Roses',
  categoryIds: [],
  price: '',
  originalPrice: '',
  rating: '0',
  image: '',
  badge: '',
  stock: '0',
  isAvailable: true,
  isActive: true,
};

function AdminProducts() {
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  const token = localStorage.getItem('adminToken');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);

  const flowerCategories = categories.filter(
    (item) => item.type === 'FLOWER_TYPE'
  );

  const occasionCategories = categories.filter(
    (item) => item.type === 'OCCASION'
  );

  const primaryCategoryNames = [
    ...new Set([
      ...fallbackFlowerCategories,
      ...flowerCategories.map((item) => item.name),
      ...products.map((product) => product.category),
    ]),
  ];

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch products.');
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(CATEGORY_API, {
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
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }

    const loadData = async () => {
      await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
    };

    loadData();
  }, []);

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.id.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' ||
      product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      ...emptyProduct,
      category:
        flowerCategories[0]?.name ||
        fallbackFlowerCategories[0],
    });
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);

    setFormData({
      id: product.id,
      name: product.name,
      category: product.category,
      categoryIds: (product.categories || [])
        .filter((item) => item.type === 'OCCASION')
        .map((item) => item.id),
      price: product.price,
      originalPrice: product.originalPrice ?? '',
      rating: product.rating ?? 0,
      image: product.image,
      badge: product.badge || '',
      stock: product.stock ?? 0,
      isAvailable: product.isAvailable,
      isActive: product.isActive,
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const toggleCategory = (categoryId) => {
    setFormData((previous) => ({
      ...previous,
      categoryIds: previous.categoryIds.includes(categoryId)
        ? previous.categoryIds.filter((id) => id !== categoryId)
        : [...previous.categoryIds, categoryId],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...formData,
        categoryIds: formData.categoryIds,
        price: Number(formData.price),
        originalPrice:
          formData.originalPrice === ''
            ? null
            : Number(formData.originalPrice),
        rating: Number(formData.rating),
        stock: Number(formData.stock),
      };

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save product.');
      }

      setSuccess(data.message || 'Product saved successfully!');
      setShowForm(false);
      setFormData(emptyProduct);
      setEditingId(null);

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/${product.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete product.');
      }

      setSuccess(data.message || 'Product deleted successfully!');
      await fetchProducts();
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
    <div className="admin-layout admin-products-page">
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

          <a href="/admin/orders">
            <span>♧</span> Orders
          </a>

          <Link to="/admin/products" className="active">
            <span>❀</span> Products
          </Link>

          <a href="/admin/customers">
            <span>♙</span> Customers
          </a>

          <a href="/admin/categories">
            <span>✿</span> Categories
          </a>
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main admin-products-main">
        <header className="admin-topbar">
          <div>
            <h1>Products</h1>
            <p>Manage your flowers and bouquets.</p>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">✿</div>
            <div>
              <strong>{admin.name || 'Administrator'}</strong>
              <span>Store Administrator</span>
            </div>
          </div>
        </header>

        <section className="products-overview">
          <div>
            <span>YOUR COLLECTION</span>
            <h2>Every bloom has a place.</h2>
            <p>Add, update and manage your store products.</p>
          </div>

          <div className="products-overview-flower">🌷</div>
        </section>

        <section className="products-toolbar">
          <div className="products-count">
            <strong>{products.length}</strong>
            <span>Total products</span>
          </div>

          <button className="add-product-button" onClick={openAddForm}>
            + Add Product
          </button>
        </section>

        {error && <p className="products-message error">{error}</p>}
        {success && <p className="products-message success">{success}</p>}

        <section className="products-filters">
          <input
            type="search"
            placeholder="Search by product name or ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="All">All Categories</option>

            {primaryCategoryNames.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </section>

        {loading ? (
          <div className="products-empty">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <span>❀</span>
            <h3>No products found</h3>
            <p>Try another search or add a new product.</p>
          </div>
        ) : (
          <section className="admin-product-grid">
            {filteredProducts.map((product) => (
              <article className="admin-product-card" key={product.id}>
                <div className="admin-product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.style.visibility = 'hidden';
                    }}
                  />

                  {product.badge && (
                    <span className="admin-product-badge">
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="admin-product-details">
                  <span className="admin-product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>
                  <p className="admin-product-id">ID: {product.id}</p>

                  {product.categories?.filter(
                    (item) => item.type === 'OCCASION'
                  ).length > 0 && (
                    <div className="product-assigned-categories">
                      <small>Assigned sections</small>
                      <div>
                        {product.categories
                          .filter((item) => item.type === 'OCCASION')
                          .map((item) => (
                            <span key={item.id}>{item.name}</span>
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="admin-product-prices">
                    <strong>{formatCurrency(product.price)}</strong>
                    {product.originalPrice && (
                      <del>{formatCurrency(product.originalPrice)}</del>
                    )}
                  </div>

                  <div className="admin-product-stock">
                    <span>Stock: {product.stock}</span>
                    <span>
                      {product.stock > 0 ? 'In stock' : 'Out of stock'}
                    </span>
                  </div>

                  <div className="admin-product-status">
                    <span className={product.isAvailable ? 'available' : 'unavailable'}>
                      {product.isAvailable ? 'Available' : 'Unavailable'}
                    </span>

                    <span className={product.isActive ? 'active-status' : 'inactive-status'}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="admin-product-actions">
                    <button
                      className="edit-product-button"
                      onClick={() => openEditForm(product)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-product-button"
                      onClick={() => handleDelete(product)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {showForm && (
        <div className="product-modal-backdrop">
          <section className="product-modal">
            <div className="product-modal-header">
              <div>
                <span>INDIAN GARDEN</span>
                <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              </div>

              <button
                type="button"
                className="close-product-modal"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-grid">
                <label>
                  Product ID *
                  <input
                    name="id"
                    value={formData.id}
                    onChange={handleInputChange}
                    disabled={Boolean(editingId)}
                    required
                  />
                </label>

                <label>
                  Product Name *
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  Primary Flower Category *
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    {!primaryCategoryNames.includes(formData.category) && (
                      <option value={formData.category}>
                        {formData.category}
                      </option>
                    )}

                    {primaryCategoryNames.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Selling Price (₹) *
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  Original Price (₹)
                  <input
                    type="number"
                    name="originalPrice"
                    min="0"
                    step="0.01"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                  />
                </label>

                <label>
                  Rating
                  <input
                    type="number"
                    name="rating"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={handleInputChange}
                  />
                </label>

                <label>
                  Stock Quantity
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    step="1"
                    value={formData.stock}
                    onChange={handleInputChange}
                  />
                </label>

                <label>
                  Badge
                  <input
                    name="badge"
                    placeholder="e.g. Bestseller"
                    value={formData.badge}
                    onChange={handleInputChange}
                  />
                </label>

                <label className="product-image-field">
                  Image URL *
                  <input
                    type="url"
                    name="image"
                    placeholder="https://..."
                    value={formData.image}
                    onChange={handleInputChange}
                    required
                  />
                </label>
              </div>

              <section className="product-category-assignment">
                <div>
                  <h3>Additional Section Assignments</h3>
                  <p>
                    Choose exactly which occasion sections should display
                    this product. Its primary flower category stays unchanged.
                  </p>
                </div>

                {occasionCategories.length === 0 ? (
                  <p className="category-assignment-empty">
                    No occasion sections have been created yet. Add them
                    from the Categories page first.
                  </p>
                ) : (
                  <div className="product-category-checkboxes">
                    {occasionCategories.map((item) => (
                      <label key={item.id}>
                        <input
                          type="checkbox"
                          checked={formData.categoryIds.includes(item.id)}
                          disabled={!item.isActive}
                          onChange={() => toggleCategory(item.id)}
                        />

                        <span>{item.name}</span>

                        {!item.isActive && (
                          <small>Inactive</small>
                        )}
                      </label>
                    ))}
                  </div>
                )}
              </section>

              <div className="product-form-options">
                <label>
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={formData.isAvailable}
                    onChange={handleInputChange}
                  />
                  Available for purchase
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                  />
                  Active product
                </label>
              </div>

              <div className="product-form-actions">
                <button
                  type="button"
                  className="cancel-product-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                    ? 'Update Product'
                    : 'Save Product'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
