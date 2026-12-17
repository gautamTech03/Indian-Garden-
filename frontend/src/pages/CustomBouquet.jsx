
import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/CustomBouquet.css';

const flowers = [
  { id: 1, name: 'Pink Rose', price: 35, image: 'https://i.pinimg.com/736x/1e/13/8b/1e138bbd9521b5d4749074461a3c831b.jpg' },
  { id: 2, name: 'White Lily', price: 80, image: 'https://i.pinimg.com/736x/3f/c1/91/3fc19118a5b0aefe13974cfdb1249c94.jpg' },
  { id: 3, name: 'Pink Tulip', price: 95, image: 'https://i.pinimg.com/736x/dc/81/ce/dc81ce694bbd4658642f73ed8cada864.jpg' },
  { id: 4, name: 'Gerbera', price: 30, image: 'https://i.pinimg.com/736x/14/c6/96/14c696afcece2259675954afef06c2fe.jpg' },
  { id: 5, name: 'Carnation', price: 35, image: 'https://i.pinimg.com/736x/bc/a3/d3/bca3d3c8f8492401cb6610ed91626843.jpg' },
  { id: 6, name: 'Orchid', price: 90, image: 'https://i.pinimg.com/736x/2b/83/de/2b83de1e546e6b89e7a3486cf7cc583c.jpg' },
  { id: 7, name: 'Sunflower', price: 55, image: 'https://i.pinimg.com/1200x/d8/95/21/d8952115067297c3545ad8d200b07844.jpg' },
  { id: 8, name: 'Chrysanthemum', price: 30, image: 'https://i.pinimg.com/736x/bd/fb/04/bdfb046f76b17baea6b2f676ca86e084.jpg' },
  { id: 9, name: 'Ranunculus', price: 45, image: 'https://i.pinimg.com/1200x/a5/03/a1/a503a111fa3c8d7facca0eac8a5c7d1e.jpg' },
  { id: 10, name: "Baby's Breath", price: 40, image: 'https://i.pinimg.com/1200x/40/fc/e8/40fce8643376e11ec6803dba1883c67c.jpg' },
];

const wrappers = [
  { id: 1, name: 'Blush Pink', price: 30, color: '#F2D7D9' },
  { id: 2, name: 'Sage Green', price: 40, color: '#D9E1D1' },
  { id: 3, name: 'Classic Ivory', price: 25, color: '#F0E5CD' },
  { id: 4, name: 'Terracotta', price: 45, color: '#C78B72' },
];

function CustomBouquet() {
  const [quantities, setQuantities] = useState({});
  const [selectedWrapper, setSelectedWrapper] = useState(null);
  const [giftEnabled, setGiftEnabled] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  const flowerTotal = flowers.reduce(
    (total, flower) =>
      total + flower.price * (quantities[flower.id] || 0),
    0
  );

  const wrapperTotal = selectedWrapper
    ? selectedWrapper.price
    : 0;

  const totalItems = Object.values(quantities).reduce(
    (sum, quantity) => sum + quantity,
    0
  );

  const totalPrice = flowerTotal + wrapperTotal;

  const updateQuantity = (id, change) => {
    setQuantities((previous) => {
      const next = (previous[id] || 0) + change;

      if (next < 0) return previous;

      return { ...previous, [id]: next };
    });
  };

  return (
    <div className="custom-bouquet-page">
      <header className="bouquet-topbar">
        <Link to="/home" className="bouquet-back">
          ← Back to home
        </Link>
        <span>INDIAN GARDEN</span>
        <span className="bouquet-top-note">MADE BY YOU ♡</span>
      </header>

      <section className="bouquet-intro">
        <span className="bouquet-eyebrow">A LITTLE CREATIVITY, A LOT OF LOVE</span>
        <h1>Make it <em>yours.</em></h1>
        <p>
          Pick your favourite blooms, choose a wrap,
          and create something beautifully personal.
        </p>
      </section>

      <main className="bouquet-builder">

        <section className="builder-section">
          <div className="builder-heading">
            <div>
              <span>01 — THE BLOOMS</span>
              <h2>Choose your flowers</h2>
              <p>Mix and match your favourite flowers.</p>
            </div>
            <span className="item-count">{totalItems} stems / bunches</span>
          </div>

          <div className="flower-grid">
            {flowers.map((flower) => (
              <article className="flower-card" key={flower.id}>
                <div className="flower-image">
                  <img src={flower.image} alt={flower.name} loading="lazy" />
                </div>

                <div className="flower-info">
                  <div>
                    <h3>{flower.name}</h3>
                    <p>₹{flower.price} / {flower.id === 10 ? 'bunch' : 'stem'}</p>
                  </div>

                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={() => updateQuantity(flower.id, -1)}
                      disabled={!quantities[flower.id]}
                      aria-label={`Remove one ${flower.name}`}
                    >
                      −
                    </button>
                    <span>{quantities[flower.id] || 0}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(flower.id, 1)}
                      aria-label={`Add one ${flower.name}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="builder-section wrapper-section">
          <div className="builder-heading">
            <div>
              <span>02 — THE FINISHING TOUCH</span>
              <h2>Choose your wrapping</h2>
              <p>A little colour makes all the difference.</p>
            </div>
          </div>

          <div className="wrapper-grid">
            {wrappers.map((wrapper) => (
              <button
                type="button"
                key={wrapper.id}
                className={`wrapper-option ${
                  selectedWrapper?.id === wrapper.id ? 'selected' : ''
                }`}
                onClick={() => setSelectedWrapper(wrapper)}
                aria-pressed={selectedWrapper?.id === wrapper.id}
              >
                <span
                  className="wrapper-swatch"
                  style={{ backgroundColor: wrapper.color }}
                />
                <span className="wrapper-name">{wrapper.name}</span>
                <span className="wrapper-price">₹{wrapper.price}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="builder-section gift-section">
          <div className="gift-heading">
            <div>
              <span>03 — A PERSONAL NOTE</span>
              <h2>Add a gift message</h2>
              <p>Make someone's day with a few thoughtful words.</p>
            </div>

            <label className="gift-toggle">
              <input
                type="checkbox"
                checked={giftEnabled}
                onChange={(event) => setGiftEnabled(event.target.checked)}
              />
              <span className="toggle-track" />
            </label>
          </div>

          {giftEnabled && (
            <div className="gift-message-box">
              <label htmlFor="giftMessage">Your message</label>
              <textarea
                id="giftMessage"
                placeholder="Write something lovely..."
                value={giftMessage}
                maxLength={200}
                onChange={(event) => setGiftMessage(event.target.value)}
              />
              <span>{giftMessage.length}/200 characters</span>
            </div>
          )}
        </section>

        <section className="bouquet-summary">
          <div>
            <span className="summary-eyebrow">YOUR LITTLE CREATION</span>
            <h2>Almost blooming!</h2>
            <p>
              {totalItems} flowers selected ·{' '}
              {selectedWrapper ? selectedWrapper.name : 'No wrapper selected'}
            </p>
          </div>

          <div className="summary-price">
            <span>Estimated total</span>
            <strong>₹{totalPrice}</strong>
          </div>

          <button
            type="button"
            className="bouquet-continue"
            disabled={totalItems === 0 || !selectedWrapper}
            onClick={() => alert('Your bouquet is ready for the next step!')}
          >
            Continue with my bouquet →
          </button>

          <p className="summary-hint">
            Choose at least one flower and a wrapper to continue.
          </p>
        </section>

      </main>
    </div>
  );
}

export default CustomBouquet;
