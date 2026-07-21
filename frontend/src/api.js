export const API_BASE_URL =
  "https://eao8i1bprd.execute-api.us-east-1.amazonaws.com";

// --- AUTH ---

export async function registerUser(userData) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify(userData),
  });

  return res.json();
}

export async function loginUser(credentials) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify(credentials),
  });

  return res.json();
}

// --- MENU ---

export async function getMenu(role) {
  // If role is 'staff', we pass it as a query param so they see unavailable items too

  const url =
    role === "staff"
      ? `${API_BASE_URL}/menu?role=staff`
      : `${API_BASE_URL}/menu`;

  const res = await fetch(url);

  return res.json();
}

export async function addMenuItem(itemData) {
  const res = await fetch(`${API_BASE_URL}/menu/items`, {
    method: "POST",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify(itemData),
  });

  return res.json();
}

export async function toggleMenuAvailability(itemId, available) {
  const res = await fetch(`${API_BASE_URL}/menu/toggle`, {
    method: "PATCH", // Use POST if your API Gateway route uses POST

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({ itemId, available }),
  });

  return res.json();
}

// --- ORDERS ---

export async function placeOrder(order) {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify(order),
  });

  return res.json();
}

export async function getMyOrders(prn) {
  const res = await fetch(
    `${API_BASE_URL}/my-orders?PRN=${encodeURIComponent(prn)}`,
  );

  return res.json();
}

export async function getAllOrders() {
  const res = await fetch(`${API_BASE_URL}/orders`);

  return res.json();
}

export async function updateOrderStatus(orderId, status) {
  const res = await fetch(`${API_BASE_URL}/orders/status`, {
    method: "PATCH", // Use POST if your API Gateway route uses POST

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({ orderId, status }),
  });

  return res.json();
}
export async function cancelOrder(orderId, reason, cancelledBy) {
  const res = await fetch(`${API_BASE_URL}/orders/cancel`, {
    method: "POST",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({ orderId, reason, cancelledBy }),
  });

  return res.json();
}
