
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import '../styles/AboutPage.css';

function AboutPage() {
  return (
    <>
      <Header />

      <main className="about-page">

        {/* Hero */}
        <section className="about-hero">
          <div className="about-hero-content">
            <span className="about-eyebrow">
              THE STORY OF INDIAN GARDEN
            </span>

            <h1>
              More than flowers.
              <br />
              <span>A feeling.</span>
            </h1>

            <p>
              Some feelings are too beautiful for words.
              Sometimes, all it takes is a bouquet.
            </p>

            <span className="about-flower-decoration">✿</span>
          </div>

          <div className="about-hero-image">
            <img
              src="https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=1200&q=85"
              alt="Beautiful flowers arranged in a bouquet"
            />
          </div>
        </section>

        {/* Brand Story */}
        <section className="about-story">
          <div className="about-story-label">
            <span>01 / OUR PHILOSOPHY</span>
            <span className="about-small-flower">✿</span>
          </div>

          <div className="about-story-content">
            <h2>
              A little beauty can
              <br />
              mean <span>everything.</span>
            </h2>

            <p>
              At Indian Garden, we believe flowers are more than
              beautiful things to look at. They are thoughtful
              gestures, little surprises, heartfelt celebrations,
              and quiet ways of saying "I'm thinking of you."
            </p>

            <p>
              From everyday expressions of love to life's most
              special occasions, our aim is to make choosing and
              sharing flowers feel simple, personal, and beautiful.
            </p>
          </div>
        </section>

        {/* Image Banner */}
        <section className="about-image-banner">
          <img
            src="https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=1600&q=85"
            alt="Soft and beautiful floral arrangement"
            loading="lazy"
          />

          <div className="about-image-caption">
            <span>BEAUTY IN EVERY BLOOM</span>
            <h2>Made for moments that matter.</h2>
          </div>
        </section>

        {/* Brand Promise */}
        <section className="about-promise">
          <div className="about-promise-heading">
            <span className="about-eyebrow">02 / THE INDIAN GARDEN WAY</span>
            <h2>Little things. <span>Big feelings.</span></h2>
            <p>
              The thoughtful details that make every floral gesture special.
            </p>
          </div>

          <div className="about-promise-grid">
            <article>
              <span className="promise-number">01</span>
              <span className="promise-icon">✿</span>
              <h3>Thoughtfully Curated</h3>
              <p>
                Flowers and arrangements chosen to help you express
                what words sometimes cannot.
              </p>
            </article>

            <article>
              <span className="promise-number">02</span>
              <span className="promise-icon">❀</span>
              <h3>Made for Moments</h3>
              <p>
                From little everyday surprises to meaningful
                celebrations, there is a bloom for every moment.
              </p>
            </article>

            <article>
              <span className="promise-number">03</span>
              <span className="promise-icon">✾</span>
              <h3>Beautifully Personal</h3>
              <p>
                Because every gesture is different, and every
                expression of affection deserves its own touch.
              </p>
            </article>
          </div>
        </section>

        {/* Closing */}
        <section className="about-closing">
          <span className="about-eyebrow">A LITTLE SOMETHING BEAUTIFUL</span>

          <h2>
            Let life
            <br />
            <span>blossom beautifully.</span>
          </h2>

          <p>
            Find the flowers that say exactly what you feel.
          </p>

          <Link to="/products" className="about-shop-button">
            Explore Our Collection <span>→</span>
          </Link>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default AboutPage;
