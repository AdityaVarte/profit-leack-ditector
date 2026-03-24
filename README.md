# 🔍 Profit Leak Detector

> Detect, quantify, and fix financial leaks in your business — in real time.

---

## 🚀 Quick Start (3 steps)

### Step 1 — Set up Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Create a project**
2. Enable **Firestore Database** (Start in **test mode**)
3. Go to **Project Settings → Service Accounts → Generate new private key** → download JSON
4. Create a **Firestore composite index** for the `inventory` collection:
   - Collection: `inventory`
   - Fields: `last_sold_date` (Ascending)
5. Open `backend/.env` and fill in your credentials:

```env
FIREBASE_PROJECT_ID=your-actual-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> **Tip:** Copy the `project_id`, `client_email`, and `private_key` fields from the downloaded JSON.

---

### Step 2 — Install & run Backend

```bash
cd backend
npm install
npm start
# ✅ Backend running on http://localhost:5000
```

---

### Step 3 — Install & run Frontend

```bash
cd frontend
npm install
npm run dev
# ✅ Frontend running on http://localhost:5173
```

Open your browser to **http://localhost:5173** 🎉

---

## 📁 Project Structure

```
profit-leak-detector/
├── backend/
│   ├── engine/
│   │   ├── ruleEngine.js       ← Core leak detection logic
│   │   └── categoryAnalysis.js ← Expense category breakdown
│   ├── routes/
│   │   ├── transactions.js
│   │   ├── inventory.js
│   │   └── insights.js
│   ├── firebase.js
│   ├── server.js
│   └── .env                    ← 🔑 Put your Firebase keys here
└── frontend/
    └── src/
        ├── pages/
        │   ├── Dashboard.jsx   ← KPIs + charts
        │   ├── Leaks.jsx       ← Top 3 leak alerts
        │   └── History.jsx     ← Full alert log
        └── components/
            ├── AddTransaction.jsx
            ├── AddInventory.jsx
            └── CategoryBreakdown.jsx
```

---

## 🧠 How the Rule Engine Works

| Rule | Trigger | Loss Formula |
|------|---------|--------------|
| **High Expense** | Expenses > 70% of revenue | `expenses − 0.7 × revenue` |
| **Revenue Drop** | Current avg < past avg | `past_avg − current_avg` |
| **Idle Inventory** | Item unsold for 30+ days | `value × quantity` |

Each insight gets:
- **Priority Score** = `impact × urgency`
- **Confidence** = based on data points + trend stability
- **Duplicate prevention** — same alert not stored twice

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/transactions` | Add transaction → trigger rule engine |
| `GET` | `/api/transactions` | Fetch all transactions |
| `POST` | `/api/inventory` | Add inventory item |
| `GET` | `/api/inventory` | Fetch all inventory |
| `GET` | `/api/insights` | Fetch stored insights |
| `GET` | `/api/insights/categories` | Category expense breakdown |
| `GET` | `/api/health` | Server health check |

---

## 💡 Demo Script

1. Add **3 revenue entries** of ₹2,000 each  
2. Add a **large expense**: ₹10,000 → Rent  
3. Navigate to **Leak Detector** → See "High Expense" alert in 🔴 RED  
4. Add an inventory item with a **last sold date > 30 days ago**  
5. See the **Idle Inventory** alert appear  
6. Go to **History** to see the full log with time filters

---

## ⚠️ Firestore Index Required

For idle inventory detection, create this index in the Firebase Console:

- **Collection**: `inventory`
- **Field**: `last_sold_date` (Ascending)

Or just click the auto-generated link from the backend console error when first running.
