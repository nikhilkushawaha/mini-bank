## Online Bank Mini System

A simplified MERN-style online banking system focused on **validation logic**, **transaction handling**, and **clean UI design**.

Backend: Node.js, Express, MongoDB Atlas, Mongoose  
Frontend: React (Vite), JavaScript, Axios, Tailwind CSS, React Router, React Hot Toast  
Deployment targets: Render (backend), Vercel (frontend), MongoDB Atlas (database)

---

### Project Structure

- **backend**
  - `server.js` – Express app, MongoDB connection, route mounting
  - `src/models/Account.js` – Mongoose `Account` schema and account number generator
  - `src/models/Transaction.js` – Mongoose `Transaction` schema for duplicate-transfer protection
  - `src/controllers/accountController.js` – Core banking logic and validations
  - `src/routes/accountRoutes.js` – REST API routes for accounts and transactions
- **frontend**
  - `vite.config.js`, `index.html`, `tailwind.config.js`, `postcss.config.js`
  - `src/main.jsx` – React entry point
  - `src/App.jsx` – Layout, navigation, routing, shared output panel
  - `src/styles/index.css` – Tailwind setup and base styles
  - `src/services/api.js` – Axios instance and API helpers
  - `src/components/OutputPanel.jsx` – Live API response viewer
  - `src/pages/AccountCreate.jsx` – Account creation screen
  - `src/pages/Transactions.jsx` – Deposit / Withdraw / Transfer tabs
  - `src/pages/AccountsList.jsx` – Accounts table with refresh

---

### Tech Stack

- **Backend**
  - Node.js, Express.js
  - MongoDB Atlas, Mongoose
  - `cors`, `dotenv`
- **Frontend**
  - React (Vite), JavaScript (no TypeScript)
  - React Router DOM
  - Axios
  - Tailwind CSS
  - React Hot Toast (toast notifications)

---

### Features

- **Account Management**
  - Create account with auto-generated unique account number (8–10 digits)
  - Fields: holder name, balance, KYC status, created date
  - Holder name validation (required, non-empty)
  - `isKYCVerified` boolean with default `false`
  - Balance cannot be negative

- **Transactions**
  - **Deposit**: validate account, amount > 0, numeric
  - **Withdraw**: validate account, amount > 0, sufficient balance
  - **Transfer**:
    - Sender and receiver must exist
    - Sender and receiver cannot be the same
    - Sender must be KYC verified
    - Amount must be numeric and > 0
    - Sender must have sufficient balance
    - Atomic update of both accounts via MongoDB transaction
    - Optional `transactionId` support to protect against duplicate requests

- **API Design & Validation**
  - REST-style endpoints under `/api/accounts`
  - Standardized JSON responses:
    - `{ "success": true|false, "message": string, "data": any }`
  - Proper HTTP status codes (200, 201, 400, 404, 500)
  - All business rules and edge cases validated server-side

- **Frontend UI**
  - Clean, responsive Tailwind-based layout
  - Navigation:
    - Create Account
    - Transactions
    - Accounts
  - Forms with client-side validation, loading states, and inline error feedback
  - Toast notifications for success and error
  - Dedicated Output Panel showing the last API response payload

---

### Backend – Environment Variables

Create `backend/.env`:

```bash
PORT=5000
MONGODB_URI="your-mongodb-atlas-connection-string"
```

Example MongoDB Atlas URI:

```bash
MONGODB_URI="mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/online_bank?retryWrites=true&w=majority"
```

---

### Frontend – Environment Variables

Create `frontend/.env`:

```bash
VITE_API_BASE_URL="http://localhost:5000/api"
```

For production (e.g., Vercel), point this to your Render backend URL, e.g.:

```bash
VITE_API_BASE_URL="https://your-backend-on-render.onrender.com/api"
```

---

### Running Locally

#### 1. Backend

```bash
cd backend
npm install
npm run dev   # or: npm start
```

The backend will run on `http://localhost:5000`.

#### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend (Vite) will run on `http://localhost:5173`.

Ensure `VITE_API_BASE_URL` in `frontend/.env` matches the backend URL.

---

### REST API Endpoints

All endpoints return JSON shaped as:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

#### 1. Create Account

- **URL**: `POST /api/accounts/create`
- **Body**:

```json
{
  "holderName": "John Doe",
  "isKYCVerified": true
}
```

- **Validation**:
  - `holderName` is required and non-empty
  - `isKYCVerified` must be boolean if present
  - Account number auto-generated, unique, 8–10 digits
  - Initial `balance = 0`

- **Success (201)**:
  - `success: true`
  - `message: "Account created successfully"`
  - `data`: created account object

- **Errors**:
  - 400 – missing/invalid holder name or invalid `isKYCVerified`
  - 500 – database error

#### 2. List Accounts

- **URL**: `GET /api/accounts`
- **Success (200)**:
  - `success: true`
  - `message: "Accounts fetched successfully"`
  - `data`: array of accounts

#### 3. Deposit Money

- **URL**: `POST /api/accounts/deposit`
- **Body**:

```json
{
  "accountNo": "12345678",
  "amount": 500
}
```

- **Validation**:
  - Account must exist
  - `amount` must be a positive number

- **Success (200)**:
  - `success: true`
  - `message: "Deposit successful"`
  - `data`: updated account

- **Errors**:
  - 400 – `"Invalid amount"` or `"Account number is required"`
  - 404 – `"Account not found"`
  - 500 – server/database error

#### 4. Withdraw Money

- **URL**: `POST /api/accounts/withdraw`
- **Body**:

```json
{
  "accountNo": "12345678",
  "amount": 200
}
```

- **Validation**:
  - Account must exist
  - `amount` must be a positive number
  - Balance must be sufficient

- **Success (200)**:
  - `success: true`
  - `message: "Withdrawal successful"`
  - `data`: updated account

- **Errors**:
  - 400 – `"Invalid amount"` or `"Insufficient balance"`
  - 404 – `"Account not found"`
  - 500 – server/database error

#### 5. Transfer Money

- **URL**: `POST /api/accounts/transfer`
- **Body**:

```json
{
  "senderAccount": "12345678",
  "receiverAccount": "87654321",
  "amount": 200,
  "transactionId": "optional-idempotency-key-123"
}
```

- **Validation Rules**:
  - Sender must exist
  - Receiver must exist
  - `senderAccount !== receiverAccount`
  - Sender must be KYC verified
  - `amount` must be numeric and > 0
  - Sender must have sufficient balance
  - Optional `transactionId`:
    - If provided and already processed, request is rejected as duplicate

- **Logic**:
  - MongoDB transaction:
    - Deduct from sender
    - Add to receiver
    - (Optionally) record transaction with unique `transactionId`

- **Success (200)**:
  - `success: true`
  - `message: "Transfer successful"`
  - `data.sender` and `data.receiver`: updated account objects

- **Error Messages** (400 / 404):
  - `"Sender account not found"` (404)
  - `"Receiver account not found"` (404)
  - `"Sender not KYC verified"` (400)
  - `"Insufficient balance"` (400)
  - `"Invalid transfer amount"` (400)
  - `"Duplicate transaction"` (400, when `transactionId` reused)

---

### Frontend Screens

- **Account Creation Screen**
  - Inputs:
    - Holder Name (required)
    - KYC Verified (checkbox)
  - Validates non-empty holder name
  - Shows success/error toasts
  - Displays full API response in the Output Panel (including generated `accountNo`)

- **Transaction Screen**
  - Tabs:
    - Deposit
    - Withdraw
    - Transfer
  - Each tab:
    - Validates account numbers and amounts (must be > 0 and numeric)
    - Displays loading state (`Processing...` button text)
    - Shows success/error toasts
    - Sends full response to the Output Panel
  - Transfer additionally:
    - Validates sender/receiver not empty
    - Prevents transfer to same account on the client (`"Cannot transfer to the same account"`)

- **Account Listing Screen**
  - Table columns:
    - Account No
    - Holder Name
    - Balance
    - KYC Status
    - Created At
  - Includes **Refresh** button with loading state
  - Each refresh also updates the shared Output Panel with the latest API response

- **Output Display Panel**
  - Always visible on the right (desktop) or below (small screens)
  - Shows:
    - Status badge (SUCCESS / ERROR)
    - Message string
    - Pretty-printed JSON `data`

---

### Important Edge Cases Covered

- Negative, zero, or non-numeric amounts (validated both client and server side)
- Non-existent accounts on deposit/withdraw/transfer
- Transfer to same account (blocked on client and server)
- Transfers without KYC (server returns `"Sender not KYC verified"`)
- Transfers with insufficient balance (server returns `"Insufficient balance"`)
- Empty input fields (client-side checks with clear messages)
- Empty request body (handled by server-side guards)
- Duplicate transfer requests (when `transactionId` is reused)
- Consistent HTTP status codes and JSON error structure

---

### Deployment Guide

#### Backend → Render

1. Push the repository to GitHub/GitLab.
2. Create a new **Web Service** on Render.
3. Select the `backend` directory as the root (or configure build/monorepo settings accordingly).
4. Set:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add environment variables in Render:
   - `PORT` – e.g., `10000` (Render will inject its own; often you can omit this)
   - `MONGODB_URI` – your MongoDB Atlas connection string
6. Deploy and note the public URL, e.g. `https://your-backend.onrender.com`.

#### Frontend → Vercel

1. Push the repository to GitHub/GitLab.
2. Import the project in Vercel.
3. Set **Root Directory** to `frontend`.
4. Build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add environment variable:
   - `VITE_API_BASE_URL="https://your-backend.onrender.com/api"`
6. Deploy; Vercel will give you a public frontend URL.

#### Database → MongoDB Atlas

1. Create a cluster in MongoDB Atlas.
2. Create a database user with username and password.
3. Whitelist IPs or allow access from anywhere (for testing).
4. Use the connection string as `MONGODB_URI` in the backend `.env` and in Render.

---

### Testing Scenarios

Use the UI or tools like Postman to verify:

- **Create account**
  - With valid holder name and KYC checked/unchecked
  - With missing holder name (expect 400)
- **Deposit money**
  - Valid deposit (expect updated balance)
  - Negative/zero/non-numeric amounts (expect 400)
  - Non-existent account (expect 404)
- **Withdraw money**
  - Valid withdrawal (expect updated balance)
  - Amount greater than balance (expect `"Insufficient balance"`, 400)
  - Invalid amount (expect 400)
  - Non-existent account (expect 404)
- **Transfer money**
  - Valid transfer between two existing, KYC-verified accounts
  - Transfer where sender is not KYC verified
  - Transfer with insufficient balance
  - Transfer to same account
  - Duplicate transfer with same `transactionId`

All of these should produce appropriate HTTP status codes and standardized JSON responses, and the frontend will surface the results in the UI and Output Panel.


