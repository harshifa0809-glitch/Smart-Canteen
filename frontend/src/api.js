export const API_BASE_URL = "https://eao8i1bprd.execute-api.us-east-1.amazonaws.com";
export async function getMenu() {
  const res = await fetch(`${API_BASE_URL}/menu`);
  return res.json();
}
export async function placeOrder(order) {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  return res.json();
}
 