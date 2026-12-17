
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import '../styles/ContactPage.css';

function ContactPage() {
  return (
    <>
      <Header />

      <main className="contact-page">
        <section className="contact-hero">
          <div className="contact-hero-content">
            <span className="contact-eyebrow">
              WE WOULD LOVE TO HEAR FROM YOU
            </span>

            <h1>
              Let's talk
              <br />
              <span>flowers.</span>
            </h1>

            <p>
              Have a question, a special request, or simply want to say hello?
              We're just a message away.
            </p>

            <span className="contact-decoration">✿</span>
          </div>

          <div className="contact-hero-image">
            <img
              src="https://images.unsplash.com/photo-1520763185298-1b434c919102?w=1200&q=85"
              alt="Beautiful flowers in a floral arrangement"
            />
          </div>
        </section>

        <section className="contact-content">
          <div className="contact-intro">
            <span className="contact-eyebrow">GET IN TOUCH</span>
            <h2>
              Every good thing
              <br />
              starts with <span>a hello.</span>
            </h2>
            <p>
              Whether you're planning a celebration or looking for the
              perfect flowers, we're happy to help.
            </p>
          </div>

          <div className="contact-details">
            <article className="contact-card">
              <span className="contact-card-icon">✉</span>
              <span className="contact-card-label">WRITE TO US</span>
              <h3>Email</h3>
              <a href="mailto:gautamdakuawork247@gmail.com">
                gautamdakuawork247@gmail.com
              </a>
            </article>

            <article className="contact-card">
              <span className="contact-card-icon">☎</span>
              <span className="contact-card-label">GIVE US A CALL</span>
              <h3>Phone</h3>
              <a href="tel:+918779162945">
                +91 87791 62945
              </a>
            </article>

            <article className="contact-card">
              <span className="contact-card-icon">✿</span>
              <span className="contact-card-label">LET'S CHAT</span>
              <h3>WhatsApp</h3>
              <a
                href="https://wa.me/918779162945"
                target="_blank"
                rel="noreferrer"
              >
                Message us →
              </a>
            </article>

            <article className="contact-card">
              <span className="contact-card-icon">⌖</span>
              <span className="contact-card-label">OUR LOCATION</span>
              <h3>Mumbai, India</h3>
              <p>Serving floral moments from Mumbai.</p>
            </article>
          </div>
        </section>

        <section className="contact-hours">
          <div>
            <span className="contact-eyebrow">WHEN TO REACH US</span>
            <h2>
              Here when
              <br />
              <span>you need us.</span>
            </h2>
          </div>

          <div className="contact-hours-info">
            <p>Monday – Saturday</p>
            <h3>8:00 AM – 7:00 PM</h3>
            <span>We look forward to hearing from you.</span>
          </div>
        </section>

        <section className="contact-closing">
          <span className="contact-eyebrow">UNTIL THEN, KEEP BLOOMING</span>
          <h2>
            Find something
            <br />
            <span>beautiful.</span>
          </h2>

          <Link to="/products" className="contact-shop-button">
            Explore Our Flowers <span>→</span>
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default ContactPage;
