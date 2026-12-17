
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/HomePage.css";

const offers = [
  {
    name: "Blush Rose Bouquet",
    price: 599,
    oldPrice: 899,
    image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=600",
  },
  {
    name: "Pure White Elegance",
    price: 799,
    oldPrice: 1199,
    image: "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=600",
  },
  {
    name: "Sunshine Blooms",
    price: 499,
    oldPrice: 699,
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=600",
  },
];

const bestSellers = [
  {
    name: "Classic Red Roses",
    price: 999,
    image: "https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=600",
  },
  {
    name: "Pastel Dreams",
    price: 1299,
    image: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=600",
  },
  {
    name: "Golden Sunflowers",
    price: 699,
    image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=600",
  },
];

function ProductCard({ product, badge }) {
  return (
    <article className="ig-product-card">
      <div className="ig-product-image">
        <img src={product.image} alt={product.name} />
        {badge && <span className="ig-product-badge">{badge}</span>}
      </div>

      <div className="ig-product-info">
        <h3>{product.name}</h3>
        <div className="ig-price">
          <span>₹{product.price}</span>
          {product.oldPrice && <del>₹{product.oldPrice}</del>}
        </div>
        <Link to="/products" className="ig-add-cart">
          Explore Product
        </Link>
      </div>
    </article>
  );
}

function HomePage() {
  return (
    <>
      <Header />

      <main className="ig-home">
        <section className="ig-hero">
          <div className="ig-hero-content">
            <span className="ig-eyebrow">FLOWERS THAT SPEAK</span>
            <h1>
              Make Every
              <br />
              <span>Moment Bloom.</span>
            </h1>
            <p>
              Thoughtfully curated flowers to make your special moments
              unforgettable.
            </p>
            <Link to="/products" className="ig-primary-btn">
              Explore Collection →
            </Link>
            <div className="ig-hero-note">
              ✿ Made with love, delivered with care.
            </div>
          </div>

          <div className="ig-hero-image">
            <img
              src="https://i.pinimg.com/1200x/dc/c2/aa/dcc2aa7da28dcaf111c4991bbf6c4fe8.jpg"
              alt="Beautiful floral arrangement"
            />
          </div>
        </section>

        <section className="ig-section">
          <div className="ig-section-heading">
            <span className="ig-eyebrow">SOMETHING FOR EVERY MOMENT</span>
            <h2>Shop by Occasion</h2>
            <p>Find the perfect blooms for every beautiful moment.</p>
          </div>

          <div className="ig-occasion-grid">
            {[
              ["Birthday", "🎂"],
              ["Anniversary", "❤️"],
              ["Wedding", "💍"],
              ["Just Because", "🌷"],
            ].map(([occasion, emoji]) => (
              <Link to="/products" className="ig-occasion-card" key={occasion}>
                <span>{emoji}</span>
                <h3>{occasion}</h3>
                <p>Discover Flowers →</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="ig-section ig-offers">
          <div className="ig-section-heading">
            <span className="ig-eyebrow">LITTLE JOYS, LOVELY PRICES</span>
            <h2>Best Offers Today</h2>
            <p>Beautiful blooms at special prices.</p>
          </div>

          <div className="ig-product-grid">
            {offers.map((product) => (
              <ProductCard key={product.name} product={product} badge="SPECIAL OFFER" />
            ))}
          </div>
        </section>

        <section className="ig-section">
          <div className="ig-section-heading">
            <span className="ig-eyebrow">CUSTOMER FAVORITES</span>
            <h2>Our Best Sellers</h2>
            <p>The blooms everyone loves.</p>
          </div>

          <div className="ig-product-grid">
            {bestSellers.map((product) => (
              <ProductCard key={product.name} product={product} badge="BESTSELLER" />
            ))}
          </div>
        </section>

        <section className="ig-new-arrivals">
          <div>
            <span className="ig-eyebrow">FRESHLY PICKED</span>
            <h2>Something Beautiful Is Here</h2>
            <p>
              Discover our newest floral collections and find your next
              favorite bouquet.
            </p>
            <Link to="/products" className="ig-primary-btn">
              Discover New Arrivals →
            </Link>
          </div>

          <img
            src="https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=900"
            alt="Fresh floral collection"
          />
        </section>

        <section className="ig-custom-section">
          <div>
            <span className="ig-eyebrow">YOUR FLOWERS, YOUR WAY</span>
            <h2>Create Your Own Bouquet</h2>
            <p>
              Choose your favorite flowers and make something truly personal.
            </p>
            <Link to="/custom-bouquet" className="ig-primary-btn">
              Build My Bouquet →
            </Link>
          </div>
        </section>

        <section className="ig-section ig-benefits-section">
          <div className="ig-section-heading">
            <span className="ig-eyebrow">THE INDIAN GARDEN PROMISE</span>
            <h2>A Little More Love in Every Bloom</h2>
          </div>

          <div className="ig-benefits">
            <div>
              <span>🌸</span>
              <h3>Beautiful Blooms</h3>
              <p>Thoughtfully selected flowers.</p>
            </div>
            <div>
              <span>🎁</span>
              <h3>Gift Ready</h3>
              <p>Elegant wrapping for every occasion.</p>
            </div>
            <div>
              <span>🚚</span>
              <h3>Delivery Options</h3>
              <p>Convenient delivery options.</p>
            </div>
            <div>
              <span>💗</span>
              <h3>Made With Love</h3>
              <p>Every bouquet tells a story.</p>
            </div>
          </div>
        </section>

        <section className="ig-newsletter">
          <span className="ig-eyebrow">A LITTLE FLORAL INSPIRATION</span>
          <h2>Stay in Bloom 🌷</h2>
          <p>Get lovely updates, floral inspiration and special offers.</p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              alert("Thanks for joining Indian Garden!");
            }}
          >
            <input type="email" placeholder="Enter your email address" required />
            <button type="submit">Join Us</button>
          </form>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default HomePage;
