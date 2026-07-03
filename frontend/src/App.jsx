import { useEffect, useState } from "react";
import { getMenu, placeOrder } from "./api";
export default function App() {
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    getMenu().then((data) => setItems(data.items || []));
  }, []);
  async function orderItem(item) {
    const result = await placeOrder({
      studentName: "Demo Student",
      items: [{ ...item, quantity: 1 }],
    });
    if (result.pickupToken) {
      setMessage(`Order placed. Pickup token: ${result.pickupToken}`);
    } else {
      setMessage(result.message || "Order failed");
    }
  }
  return (
    <main style={{ padding: 24, fontFamily: "Arial" }}>
      <h1>Smart Canteen</h1>
      <p>{message}</p>
      {items.map((item) => (
        <section
          key={item.itemId}
          style={{
            border: "1px solid #ddd",
            padding: 16,
            marginBottom: 12,
            borderRadius: 8,
          }}
        >
          <h3>{item.name}</h3>
          <p>Price: Rs. {item.price}</p>
          <p>Stock: {item.stock}</p>
          <button onClick={() => orderItem(item)}>Order</button>
        </section>
      ))}
    </main>
  );
}
