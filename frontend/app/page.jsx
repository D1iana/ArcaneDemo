"use client";
import { useState, useEffect } from "react";

const RARITY_COLORS = {
  Common:    "#9ca3af",
  Uncommon:  "#22c55e",
  Rare:      "#3b82f6",
  Epic:      "#a855f7",
  Legendary: "#d4af37"
};

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState("weapon");

  async function fetchItems() {
    const res = await fetch("http://localhost:3001/items");
    setItems(await res.json());
  }

  useEffect(() => { fetchItems(); }, []);

  async function generate() {
    setLoading(true);
    await fetch("http://localhost:3001/items/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type })
    });
    await fetchItems();
    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0d0610", color: "#e8d5b7", fontFamily: "Georgia, serif", padding: "40px 60px" }}>

      <div style={{ borderBottom: "1px solid #d4af3733", paddingBottom: 24, marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, letterSpacing: 8, color: "#d4af37", margin: 0 }}>⚔ THE ARCANE FORGE</h1>
        <p style={{ color: "#6b5a3e", margin: "6px 0 0", fontStyle: "italic" }}>Relics of the Shadowrealm</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 40, alignItems: "center" }}>
        <select
          value={type}
          onChange={e => setType(e.target.value)}
          style={{ background: "#1a0a2e", color: "#e8d5b7", border: "1px solid #d4af3744", padding: "10px 16px", borderRadius: 6, fontSize: 14, cursor: "pointer" }}
        >
          <option value="weapon">Weapon</option>
          <option value="spell">Spell</option>
          <option value="potion">Potion</option>
          <option value="scroll">Scroll</option>
          <option value="artifact">Artifact</option>
        </select>

        <button
          onClick={generate}
          disabled={loading}
          style={{ background: loading ? "#2a1a0e" : "#d4af1722", color: "#d4af37", border: "1px solid #d4af3766", padding: "10px 28px", borderRadius: 6, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", letterSpacing: 2 }}
        >
          {loading ? "FORGING..." : "⚔ FORGE ITEM"}
        </button>

        <span style={{ color: "#6b5a3e", fontSize: 13 }}>{items.length} relics forged</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {items.map(item => {
          const color = RARITY_COLORS[item.rarity] || "#9ca3af";
          return (
            <div key={item._id} style={{ background: "linear-gradient(135deg, #1a0a2e, #0d0610)", border: `1px solid ${color}55`, borderRadius: 10, overflow: "hidden", boxShadow: `0 0 20px ${color}22` }}>
              
              {item.imageUrl ? (
                <div style={{ position: "relative", height: 200, background: "#1a0a2e" }}>
                  <div id={`loader-${item._id}`} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#d4af3766", fontSize: 11, letterSpacing: 3 }}>
                    GENERATING...
                  </div>
             <img
  src={item.imageUrl}
  alt={item.name}
  onLoad={e => {
    e.target.style.opacity = 1;
    const loader = document.getElementById(`loader-${item._id}`);
    if (loader) loader.style.display = "none";
  }}
  onError={e => { e.target.style.display = "none"; }}
  style={{ width: "100%", height: 200, objectFit: "cover", display: "block", opacity: 0, position: "relative", zIndex: 1, transition: "opacity 0.5s" }}
/>
                </div>
              ) : (
                <div style={{ height: 200, background: "#1a0a2e", display: "flex", alignItems: "center", justifyContent: "center", color: "#d4af3744", fontSize: 48 }}>◈</div>
              )}

              <div style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                  <h3 style={{ margin: 0, color: "#d4af37", fontSize: 15, letterSpacing: 1 }}>{item.name}</h3>
                  <span style={{ color, fontSize: 11, fontWeight: "bold", letterSpacing: 1 }}>{item.rarity?.toUpperCase()}</span>
                </div>
                <p style={{ margin: "0 0 8px", color: "#888", fontSize: 11, textTransform: "uppercase", letterSpacing: 2 }}>{item.type}</p>
                <p style={{ margin: 0, color: "#c4a882", fontSize: 13, lineHeight: 1.6, fontStyle: "italic" }}>{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {items.length === 0 && !loading && (
        <div style={{ textAlign: "center", padding: "80px 0", color: "#6b5a3e" }}>
          <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>◈</div>
          <p style={{ letterSpacing: 4, fontSize: 13 }}>THE FORGE AWAITS</p>
        </div>
      )}
    </div>
  );
}