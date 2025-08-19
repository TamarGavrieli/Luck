import { useEffect, useState, useMemo } from "react";
import "./style.css";


const API = "http://localhost:4000/api/cars";

// אילו שדות יש לנו בטבלה (למעט id)
const FIELDS = [
  { name: "Car_name", label: "Car_name", type: "text", required: true },
  { name: "Efficiency", label: "Efficiency", type: "number" },
  { name: "Fast_charge", label: "Fast_charge", type: "number" },
  { name: "Price", label: "Price", type: "number" },
  { name: "Range", label: "Range", type: "number" },
  { name: "Top_speed", label: "Top_speed", type: "number" },
  { name: "Acceleration", label: "Acceleration", type: "number" },
];

export default function App() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);

  // טופס הוספה
  const [form, setForm] = useState(
    Object.fromEntries(FIELDS.map((f) => [f.name, ""]))
  );

  // עריכה
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
//חיפוש
const [query, setQuery] = useState("");


const toNumberOrNull = (v) =>
  v === "" || v === null || v === undefined ? null : Number(v);

  const loadCars = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      const data = await res.json();
      setCars(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  // שינוי ערך בשדות
  const onChange = (setter) => (e) => {
    const { name, value } = e.target;
    setter((prev) => ({ ...prev, [name]: value }));
  };

  // יצירה (עם כל השדות)
  const createCar = async (e) => {
    e.preventDefault();
    if (!String(form.Car_name || "").trim()) {
      alert("Car_name הוא שדה חובה");
      return;
    }
    const payload = { ...form };
    // ממירים שדות מספריים
    FIELDS.filter((f) => f.type === "number").forEach(
      (f) => (payload[f.name] = toNumberOrNull(payload[f.name]))
    );

    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Create failed");
      return;
    }
    // איפוס טופס + ריענון
    setForm(Object.fromEntries(FIELDS.map((f) => [f.name, ""])));
    loadCars();
  };

  // מחיקה
  const deleteCar = async (id) => {
    if (!confirm("למחוק את הרשומה?")) return;
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Delete failed");
      return;
    }
    setCars((prev) => prev.filter((c) => c.id !== id));
  };

  // התחלת עריכה
  const startEdit = (car) => {
    setEditId(car.id);
    // ממירים null לשרשור ריק כדי שיופיע באינפוט
    const initial = { ...car };
    FIELDS.forEach((f) => {
      initial[f.name] = initial[f.name] ?? "";
    });
    setEditForm(initial);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditForm({});
  };

  // שמירת עריכה (עם כל השדות)
  const saveEdit = async () => {
    if (!String(editForm.Car_name || "").trim()) {
      alert("Car_name הוא שדה חובה");
      return;
    }
    const payload = { ...editForm };
    FIELDS.filter((f) => f.type === "number").forEach(
      (f) => (payload[f.name] = toNumberOrNull(payload[f.name]))
    );
    const res = await fetch(`${API}/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Update failed");
      return;
    }
    setEditId(null);
    setEditForm({});
    loadCars();
  };

  const filtered = useMemo(() => {
  const q = query.trim().toLowerCase();
  if (!q) return cars;

  // חיפוש בשם
  const byName = (c) => (c.Car_name || "").toLowerCase().includes(q);

  // אם המשתמש כתב מספר, נחפש גם בשדות המספריים
  const isNum = !isNaN(Number(q));
  const byNumbers = (c) =>
    isNum &&
    [
      c.Efficiency, c.Fast_charge, c.Price,
      c.Range, c.Top_speed, c.Acceleration,
    ].some((v) => String(v ?? "").includes(q));

  return cars.filter((c) => byName(c) || byNumbers(c));
}, [cars, query]);


return (
  <div style={page}>
    {/* כותרת */}
    <div style={card}>
      <h1 style={{ margin: 0 }}>EV Cars</h1>
    </div>

    {/* חיפוש */}
    <div style={{ ...card, display: "flex", gap: 12, alignItems: "center" }}>
      <input
        placeholder="חיפוש לפי שם או מספר"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ flex: 1, padding: 8 }}
      />
     {query.trim() && (
  <span style={{ color: "#6b7280" }}>נמצאו {filtered.length}</span>
)}

    </div>

    {/* טופס הוספת רכב — כל השדות */}
    <form onSubmit={createCar} style={card}>
      <h3 style={{ marginTop: 0 }}>הוספת רכב</h3>
      <div style={grid}>
        {FIELDS.map((f) => (
          <label key={f.name} style={label}>
            <span>
              {f.label} {f.required ? "*" : ""}
            </span>
            <input
              name={f.name}
              type={f.type}
              step={f.type === "number" ? "any" : undefined}
              value={form[f.name]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
              required={!!f.required}
            />
          </label>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <button type="submit">הוספה</button>
      </div>
    </form>

    {/* טבלה — משתמשים ב-filtered */}
    <div style={card}>
      <h3 style={{ marginTop: 0 }}>רשימת רכבים</h3>
      {loading ? (
        <p>טוען…</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={table}>
            <thead>
              <tr>
                <th>ID</th>
                {FIELDS.map((f) => (
                  <th key={f.name}>{f.label}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={FIELDS.length + 2} style={{ textAlign: "center", padding: 16 }}>
                    אין נתונים תואמים — נסי לשנות את החיפוש או להוסיף רשומה
                  </td>
                </tr>
              ) : (
                filtered.map((c) =>
                  editId === c.id ? (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      {FIELDS.map((f) => (
                        <td key={f.name} data-label={f.label}>
                               <input
    name={f.name}
    type={f.type}
    step={f.type === "number" ? "any" : undefined}
    value={editForm[f.name] ?? ""}
    onChange={(e) =>
      setEditForm((prev) => ({ ...prev, [f.name]: e.target.value }))
    }
    style={{ width: "100%" }}
  />
</td>

                      ))}
                      <td style={{ whiteSpace: "nowrap" }}>
                        <button type="button" onClick={saveEdit}>שמירה</button>{" "}
                        <button type="button" onClick={cancelEdit}>ביטול</button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      {FIELDS.map((f) => (
                        <td key={f.name} data-label={f.label}>{c[f.name] ?? "—"}</td>

                      ))}
                      <td style={{ whiteSpace: "nowrap" }}>
                        <button type="button" onClick={() => { setEditId(c.id); setEditForm(
                          Object.fromEntries(FIELDS.map(ff => [ff.name, c[ff.name] ?? ""]))
                        ); }}>עריכה</button>{" "}
                        <button type="button" onClick={() => deleteCar(c.id)}>מחיקה</button>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
);

}

/* סגנון בסיסי ורספונסיבי בלי ספריות */
const page = {
  maxWidth: 1200,
  margin: "24px auto",
  padding: "0 16px",
  fontFamily: "system-ui, Arial",
  background: "#f6f7f8",
};
const card = {
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  boxShadow: "0 2px 10px rgba(0,0,0,.06)",
  marginBottom: 16,
};
const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 12,
};
const label = { display: "grid", gap: 6, fontSize: 14 };
const table = {
  width: "100%",
  borderCollapse: "collapse",
};
