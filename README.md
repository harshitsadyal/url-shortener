# 🔗 url2Shot - Full-Stack MERN URL Shortener & Analytics

A production-grade, full-stack URL shortening platform built for **College Evaluation 2** using the **MERN** stack (**MongoDB Atlas**, **Express.js**, **React 19**, **Node.js**).

---

## 🚀 What's New in Evaluation 2?

- ⚛️ **Modern React Frontend**: Migrated from Vanilla DOM to a component-driven React architecture (Vite, React Router, Context API) while preserving 100% of the sleek original UI and animations.
- 🍃 **MongoDB Atlas Integration**: Migrated from flat `urls.json` file storage to cloud-hosted MongoDB Atlas with Mongoose schemas, indexes, and document relationships.
- 🔐 **JWT User Authentication**: Full user signup and signin system with password hashing (`bcryptjs`), JSON Web Tokens (JWT), and protected user routes.
- 📱 **QR Code Generation & Download**: Instant high-resolution QR code generator for any shortened link with one-click PNG download.
- ✏️ **Custom Short Slugs / Vanity URLs**: Users can specify their own custom readable aliases (e.g., `/harshu-portfolio` or `/notes`).
- 📊 **Smart Device Analytics**: User-Agent parsing detects visitor device type (Desktop, Mobile, Tablet) and browser in real time.
- 📥 **Export to CSV**: Download your link history and analytics report in a single click.
- 🔍 **Real-Time Search & Filtering**: Instant client-side search to locate links quickly.

---

## 🛠️ Architecture & Tech Stack

```
url-shortener/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB Mongoose connection handler
│   ├── models/
│   │   ├── User.js             # User Schema (name, email, bcrypt hash)
│   │   └── Url.js              # URL Schema (shortCode, longUrl, customSlug, analytics, user ref)
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, Profile controllers
│   │   └── urlController.js    # Shorten, Redirect, List, Delete, Analytics controllers
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT token verification (protect & optionalAuth)
│   ├── routes/
│   │   ├── authRoutes.js       # /api/auth endpoints
│   │   └── urlRoutes.js        # /api/urls endpoints
│   ├── server.js               # Express 5 server & static delivery
│   └── .env                    # MONGO_URI, JWT_SECRET, PORT
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Navbar, AuthModal, QrModal, Toast, InfoModals
│   │   ├── context/            # AuthContext (React Context for JWT session)
│   │   ├── pages/              # LandingPage.jsx, Dashboard.jsx
│   │   ├── services/           # api.js (Fetch wrapper with Bearer token)
│   │   └── styles/             # landing.css, app.css, style.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
```

---

## ⚡ How to Run the Project

### 1. Configure MongoDB Atlas Connection
Open `backend/.env` and paste your MongoDB Atlas connection string:
```env
PORT=5000
BASE_URL=http://localhost:5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/urlshortener?retryWrites=true&w=majority
JWT_SECRET=super_secret_jwt_key_evaluation_2026_quicklink
```

### 2. Start the Server
To run the unified full-stack application (backend API + React frontend):
```bash
npm start
```
Open your browser and navigate to:
```
http://localhost:5000
```

### 3. (Optional) Run React in Vite Dev Mode
If you want hot-reloading for frontend modifications:
```bash
# Terminal 1: Start backend
npm run server

# Terminal 2: Start frontend
npm run client
```
Visit `http://localhost:3000` (API calls automatically proxy to `:5000`).

---

## 🎓 College Viva / Evaluation Prep (Expected Questions & Answers)

### Q1: Why did you migrate from `urls.json` to MongoDB?
- **Answer**: 
  - `urls.json` suffered from file locking, race conditions during simultaneous writes, and $O(n)$ search latency.
  - MongoDB provides $O(1)$ indexed searches via B-tree indexing on `shortCode`, handles high-concurrency connections safely, and enables document relationships (linking URLs to a specific User `_id`).

### Q2: How does Authentication work with JWT?
- **Answer**:
  1. When a user registers or logs in, the backend verifies credentials with `bcrypt.compare()`.
  2. The server signs a payload `{ id: user._id }` using a secret key (`JWT_SECRET`) to create a token.
  3. The frontend stores this token in `localStorage` and sends it in the HTTP header:
     `Authorization: Bearer <token>`.
  4. The backend `protect` middleware decodes and verifies the token using `jwt.verify()` before granting access to private resources like `/api/urls/my-urls`.

### Q3: How does the URL Redirection and Analytics Tracking work?
- **Answer**:
  - When a visitor visits `http://localhost:5000/:code`, Express matches the `:code` parameter.
  - The controller queries MongoDB with `Url.findOne({ $or: [{ shortCode: code }, { customSlug: code }] })`.
  - It inspects the `req.headers['user-agent']` to detect device type (Mobile/Desktop) and browser, pushes a record to the `analytics` subdocument array, increments the `clicks` counter, and executes an HTTP `302 Found` redirection via `res.redirect(url.longUrl)`.

### Q4: What makes React advantageous over Vanilla DOM manipulation in this project?
- **Answer**:
  - React uses a **Virtual DOM** and declarative state updates (`useState`, `useEffect`, `useContext`), eliminating manual `document.getElementById` and `innerHTML` mutations.
  - It provides reusable component architecture (`Navbar`, `AuthModal`, `QrModal`, `Toast`) and client-side routing without full page reloads.

### Q5: How is the QR Code generated?
- **Answer**:
  - We use the `qrcode.react` library to dynamically generate SVG-based vector QR codes directly in the browser from the destination URL. A canvas conversion script allows users to download it as a high-res PNG image.
