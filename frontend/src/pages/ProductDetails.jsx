
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import { products } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';
import '../styles/ProductDetails.css';

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);

  // Scroll to the top whenever a different product is opened.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });

    setSelectedImage(0);
  }, [id]);

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const images = product
    ? [product.image, ...(product.images || [])].filter(
        (image, index, array) =>
          image && array.indexOf(image) === index
      )
    : [];

  if (!product) {
    return (
      <>
        <Header />

        <main className="product-not-found">
          <h1>Flower Not Found</h1>
          <p>Sorry, we couldn't find this flower.</p>
          <Link to="/products">Explore Our Flowers</Link>
        </main>

        <Footer />
      </>
    );
  }

  const recommendations = products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.isActive !== false &&
        item.isAvailable !== false
    )
    .sort((a, b) => {
      if (
        a.category === product.category &&
        b.category !== product.category
      ) {
        return -1;
      }

      if (
        b.category === product.category &&
        a.category !== product.category
      ) {
        return 1;
      }

      return 0;
    })
    .slice(0, 4);

  return (
    <>
      <Header />

      <main className="product-details-page">
        <div className="product-details-container">

          {/* BREADCRUMB */}
          <div className="product-breadcrumb">
            <Link to="/home">Home</Link>
            <span>/</span>
            <Link to="/products">Flowers</Link>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <strong>{product.name}</strong>
          </div>

          <section className="product-details-layout">

            {/* PRODUCT IMAGE GALLERY */}
            <div className="product-gallery">
              <div className="product-thumbnails">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={
                      selectedImage === index
                        ? 'product-thumbnail active'
                        : 'product-thumbnail'
                    }
                    onClick={() => setSelectedImage(index)}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>

              <div className="product-main-image">
                <img
                  src={images[selectedImage] || product.image}
                  alt={product.name}
                />

                {product.badge && (
                  <span className="product-detail-badge">
                    {product.badge}
                  </span>
                )}
              </div>
            </div>

            {/* PRODUCT INFORMATION */}
            <div className="product-information">
              <span className="product-category">
                {product.category}
              </span>

              <h1>{product.name}</h1>

              <div className="product-rating">
                <span>★</span>
                <strong>{product.rating || 'New'}</strong>
                <span className="rating-label">
                  Customer Rating
                </span>
              </div>

              {/* PRICE */}
              <div className="product-detail-price">
                <strong>₹{product.price}</strong>

                {product.originalPrice > product.price && (
                  <>
                    <del>₹{product.originalPrice}</del>

                    <span>
                      {Math.round(
                        ((product.originalPrice - product.price) /
                          product.originalPrice) *
                          100
                      )}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* DESCRIPTION */}
              <div className="product-description">
                <h3>About This Bouquet</h3>

                <p>
                  Bring beauty and happiness into every moment with our{' '}
                  {product.name}. Thoughtfully selected blooms make this
                  arrangement a lovely choice for gifting, celebrations,
                  and making ordinary days special.
                </p>
              </div>

              {/* AVAILABILITY */}
              <div className="product-detail-availability">
                <span className="availability-dot"></span>

                {product.isAvailable !== false && product.stock > 0
                  ? 'Available'
                  : 'Currently unavailable'}
              </div>

              {/* ADD TO CART */}
              <div className="product-detail-actions">
                <button
                  type="button"
                  className="add-to-cart-button"
                  disabled={
                    product.isAvailable === false ||
                    product.stock <= 0
                  }
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </div>

              {/* PRODUCT NOTES */}
              <div className="product-detail-notes">
                <p>✿ Carefully selected blooms</p>
                <p>✿ Beautifully presented</p>
                <p>✿ Made for memorable moments</p>
              </div>
            </div>
          </section>

          {/* RECOMMENDATIONS */}
          <section className="product-recommendations">
            <div className="recommendation-heading">
              <span>DISCOVER MORE</span>
              <h2>You May Also Like</h2>
              <p>More beautiful blooms worth exploring.</p>
            </div>

            <div className="recommendation-grid">
              {recommendations.map((item) => (
                <Link
                  to={`/products/${item.id}`}
                  className="recommendation-card"
                  key={item.id}
                >
                  <div className="recommendation-image">
                    <img
                      src={item.image}
                      alt={item.name}
                    />
                  </div>

                  <div className="recommendation-info">
                    <span>{item.category}</span>
                    <h3>{item.name}</h3>
                    <strong>₹{item.price}</strong>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;
