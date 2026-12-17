
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import { products, categories } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';
import '../styles/ProductsPage.css';

const PRICE_BINS = [
  { min: 0, max: 500, label: '₹0–500' },
  { min: 500, max: 1000, label: '₹500–1k' },
  { min: 1000, max: 1500, label: '₹1k–1.5k' },
  { min: 1500, max: 2000, label: '₹1.5k–2k' },
  { min: 2000, max: 2500, label: '₹2k–2.5k' },
];

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  const getCategoryFromUrl = () => {
    const requestedCategory = searchParams.get('category');

    if (!requestedCategory) return 'All Flowers';

    const normalizedCategory =
      requestedCategory === 'Mixed Flower Bouquets'
        ? 'Mixed Bouquets'
        : requestedCategory;

    return categories.includes(normalizedCategory)
      ? normalizedCategory
      : 'All Flowers';
  };

  const [selectedCategory, setSelectedCategory] = useState(
    getCategoryFromUrl
  );

  const [search, setSearch] = useState(
    searchParams.get('search') || ''
  );

  const [sortBy, setSortBy] = useState('featured');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2500);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountOnly, setDiscountOnly] = useState(false);

  useEffect(() => {
    setSelectedCategory(getCategoryFromUrl());
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const activeProducts = useMemo(
    () => products.filter((product) => product.isActive),
    []
  );

  const availableProducts = useMemo(
    () =>
      activeProducts.filter(
        (product) => product.isAvailable && product.stock > 0
      ),
    [activeProducts]
  );

  const histogram = useMemo(
    () =>
      PRICE_BINS.map((bin, index) => ({
        ...bin,
        count: availableProducts.filter((product) => {
          if (index === PRICE_BINS.length - 1) {
            return (
              product.price >= bin.min &&
              product.price <= bin.max
            );
          }

          return (
            product.price >= bin.min &&
            product.price < bin.max
          );
        }).length,
      })),
    [availableProducts]
  );

  const highestBinCount = Math.max(
    ...histogram.map((bin) => bin.count),
    1
  );

  const filteredProducts = useMemo(() => {
    let result = [...activeProducts];

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      );
    }

    if (selectedCategory !== 'All Flowers') {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    result = result.filter(
      (product) =>
        product.price >= minPrice &&
        product.price <= maxPrice
    );

    if (inStockOnly) {
      result = result.filter(
        (product) =>
          product.isAvailable && product.stock > 0
      );
    }

    if (discountOnly) {
      result = result.filter(
        (product) =>
          product.originalPrice &&
          product.originalPrice > product.price
      );
    }

    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort(
        (a, b) => (b.rating || 0) - (a.rating || 0)
      );
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [
    activeProducts,
    search,
    selectedCategory,
    minPrice,
    maxPrice,
    inStockOnly,
    discountOnly,
    sortBy,
  ]);

  const choosePriceBin = (bin) => {
    setMinPrice(bin.min);
    setMaxPrice(bin.max);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);

    const nextParams = {};

    if (category !== 'All Flowers') {
      nextParams.category = category;
    }

    if (search.trim()) {
      nextParams.search = search.trim();
    }

    setSearchParams(nextParams);
  };

  const clearFilters = () => {
    setSelectedCategory('All Flowers');
    setSearch('');
    setSortBy('featured');
    setMinPrice(0);
    setMaxPrice(2500);
    setInStockOnly(false);
    setDiscountOnly(false);
    setSearchParams({});
  };

  const handleSearchChange = (value) => {
    setSearch(value);
  };

  return (
    <>
      <Header />

      <main className="products-page">
        <div className="products-container">
          <section className="shop-layout">

            {/* FILTER SIDEBAR */}
            <aside className="filter-sidebar">
              <div className="sidebar-title">
                <div>
                  <span className="sidebar-eyebrow">
                    YOUR SELECTION
                  </span>
                  <h2>Refine & Discover</h2>
                </div>

                <button onClick={clearFilters}>Reset</button>
              </div>

              {/* PRICE FILTER */}
              <div className="filter-section price-section">
                <div className="filter-heading">
                  <h3>Price distribution</h3>
                  <span>₹ INR</span>
                </div>

                <p className="filter-description">
                  Available blooms across price ranges
                </p>

                <div className="histogram">
                  <div className="histogram-bars">
                    {histogram.map((bin) => (
                      <button
                        type="button"
                        className="histogram-bin"
                        key={bin.label}
                        onClick={() => choosePriceBin(bin)}
                        title={`${bin.label}: ${bin.count} available products`}
                        aria-label={`Filter ${bin.label}, ${bin.count} available products`}
                      >
                        <span className="histogram-count">
                          {bin.count}
                        </span>

                        <span className="histogram-bar-track">
                          <span
                            className="histogram-bar"
                            style={{
                              height: `${
                                (bin.count / highestBinCount) * 100
                              }%`,
                            }}
                          />
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="histogram-labels">
                    {histogram.map((bin) => (
                      <span key={bin.label}>
                        {bin.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="price-inputs">
                  <label>
                    <span>Minimum</span>
                    <div>
                      <span>₹</span>
                      <input
                        type="number"
                        min="0"
                        max={maxPrice}
                        value={minPrice}
                        onChange={(event) =>
                          setMinPrice(
                            Math.max(
                              0,
                              Number(event.target.value)
                            )
                          )
                        }
                      />
                    </div>
                  </label>

                  <label>
                    <span>Maximum</span>
                    <div>
                      <span>₹</span>
                      <input
                        type="number"
                        min={minPrice}
                        max="2500"
                        value={maxPrice}
                        onChange={(event) =>
                          setMaxPrice(
                            Math.min(
                              2500,
                              Number(event.target.value)
                            )
                          )
                        }
                      />
                    </div>
                  </label>
                </div>
              </div>

              {/* CATEGORY FILTER */}
              <div className="filter-section">
                <h3>Flower families</h3>

                <div className="category-options">
                  {categories.map((category) => (
                    <button
                      key={category}
                      className={
                        selectedCategory === category
                          ? 'selected'
                          : ''
                      }
                      onClick={() =>
                        handleCategoryChange(category)
                      }
                    >
                      <span className="category-radio" />
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* AVAILABILITY FILTER */}
              <div className="filter-section">
                <h3>Availability & offers</h3>

                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(event) =>
                      setInStockOnly(event.target.checked)
                    }
                  />
                  <span>Only show available flowers</span>
                </label>

                <label className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={discountOnly}
                    onChange={(event) =>
                      setDiscountOnly(event.target.checked)
                    }
                  />
                  <span>Special offers only</span>
                </label>
              </div>

              <div className="sidebar-note">
                <span>✿</span>
                <p>Every bloom is chosen with care.</p>
              </div>
            </aside>

            <div className="shop-divider" />

            {/* PRODUCT RESULTS */}
            <section className="product-results">

              {/* HEADING WITH SEARCH AND SORT ON THE RIGHT */}
              <div className="results-heading">
                <div className="results-title">
                  <span className="results-eyebrow">
                    CURATED FOR YOU
                  </span>

                  <h2>
                    {selectedCategory === 'All Flowers'
                      ? 'Our Blooms'
                      : selectedCategory}
                  </h2>

                  <p>
                    Showing {filteredProducts.length} of{' '}
                    {activeProducts.length} products
                  </p>
                </div>

                <div className="results-controls">
                  <div className="collection-search">
                    <span>⌕</span>

                    <input
                      type="search"
                      placeholder="Search flowers..."
                      value={search}
                      onChange={(event) =>
                        handleSearchChange(event.target.value)
                      }
                      aria-label="Search flowers"
                    />

                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <label className="collection-sort">
                    <span>Sort by</span>

                    <select
                      value={sortBy}
                      onChange={(event) =>
                        setSortBy(event.target.value)
                      }
                    >
                      <option value="featured">Featured</option>
                      <option value="price-low">
                        Price: Low to High
                      </option>
                      <option value="price-high">
                        Price: High to Low
                      </option>
                      <option value="rating">Top Rated</option>
                      <option value="name">Name: A to Z</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* PRODUCT GRID */}
              {filteredProducts.length > 0 ? (
                <div className="product-grid">
                  {filteredProducts.map((product) => {
                    const isAvailable =
                      product.isAvailable && product.stock > 0;

                    const discount = product.originalPrice
                      ? Math.round(
                          ((product.originalPrice - product.price) /
                            product.originalPrice) *
                            100
                        )
                      : 0;

                    return (
                      <article
                        className="product-card"
                        key={product.id}
                      >
                        <Link
                          to={`/products/${product.id}`}
                          className="product-card-link"
                          aria-label={`View ${product.name} details`}
                        >
                          <div className="product-image-wrap">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="product-image"
                              loading="lazy"
                            />

                            {product.badge && (
                              <span className="product-badge">
                                {product.badge}
                              </span>
                            )}

                            {discount > 0 && (
                              <span className="discount-badge">
                                {discount}% OFF
                              </span>
                            )}

                            {!isAvailable && (
                              <div className="out-of-stock-overlay">
                                <span>
                                  Currently unavailable
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="product-info">
                            <span className="product-category">
                              {product.category}
                            </span>

                            <h3>{product.name}</h3>

                            <div className="product-rating">
                              <span>★</span>
                              {product.rating}
                            </div>

                            <div className="product-price">
                              <strong>
                                ₹{product.price.toLocaleString('en-IN')}
                              </strong>

                              {product.originalPrice && (
                                <del>
                                  ₹
                                  {product.originalPrice.toLocaleString(
                                    'en-IN'
                                  )}
                                </del>
                              )}
                            </div>
                          </div>
                        </Link>

                        {/* ADD TO CART */}
                        <button
                          type="button"
                          className="add-cart-button"
                          disabled={!isAvailable}
                          onClick={() => addToCart(product)}
                        >
                          {isAvailable
                            ? 'Add to bag +'
                            : 'Out of stock'}
                        </button>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-products">
                  <span>✿</span>
                  <h3>No blooms found</h3>
                  <p>
                    Try changing your search or filters.
                  </p>
                  <button onClick={clearFilters}>
                    Clear all filters
                  </button>
                </div>
              )}
            </section>
          </section>
        </div>
      </main>
    </>
  );
}

export default ProductsPage;
