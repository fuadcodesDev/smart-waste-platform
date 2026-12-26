const baseUrl = process.env.SSLCZ_BASE_URL || "https://sandbox.sslcommerz.com";

// Asks SSLCommerz to open a payment page and returns the page address
async function createGatewaySession(details) {
  const body = new URLSearchParams({
    store_id: process.env.SSLCZ_STORE_ID,
    store_passwd: process.env.SSLCZ_STORE_PASSWORD,
    ...details,
  });

  const response = await fetch(`${baseUrl}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const data = await response.json();

  if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
    throw new Error(data.failedreason || "The payment gateway refused the request");
  }

  return data.GatewayPageURL;
}

// Asks SSLCommerz directly whether a payment really happened.
// This is the server-side check the assignment asks for.
async function validateGatewayPayment(valId) {
  const query = new URLSearchParams({
    val_id: valId,
    store_id: process.env.SSLCZ_STORE_ID,
    store_passwd: process.env.SSLCZ_STORE_PASSWORD,
    format: "json",
  });

  const response = await fetch(
    `${baseUrl}/validator/api/validationserverAPI.php?${query}`
  );

  return response.json();
}

module.exports = { createGatewaySession, validateGatewayPayment };