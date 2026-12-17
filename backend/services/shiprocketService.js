
const SHIPROCKET_API = 'https://apiv2.shiprocket.in/v1/external';

let cachedToken = null;
let tokenExpiry = 0;

export const getShiprocketToken = async () => {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    throw new Error('Shiprocket credentials are missing from .env');
  }

  const response = await fetch(
    `${SHIPROCKET_API}/auth/login`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok || !data.token) {
    throw new Error(
      data.message || 'Shiprocket authentication failed.'
    );
  }

  cachedToken = data.token;

  // Refresh the token before its expected 10-day expiry.
  tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;

  return cachedToken;
};
