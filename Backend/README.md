# Backend-1 (3 Panel Setup: Admin, Agent, User)

Node.js & Express.js ka industry-standard project setup, jisme 3 alag-alag panels banaye gaye hain:
1. **Admin Panel** (`/api/admin`)
2. **Agent Panel** (`/api/agent`)
3. **User Panel** (`/api/user`)

Database (MySQL) connection abhi connect nahi kiya gaya hai. Code ko clean, modular aur standard naming conventions ke sath rakha gaya hai taaki production-grade structure follow ho sake.

---

##  Industry Standard Folder & File Structure

```text
Backend-1/
├── .env                     # Environment variables (PORT, DB credentials)
├── .env.example             # Example template for .env
├── .gitignore               # Ignored files (node_modules, .env)
├── package.json             # Dependencies aur scripts
├── README.md                # Project documentation
└── src/
    ├── app.js               # Express application config (Middlewares & Route mounting)
    ├── server.js            # Server entry point (Port listener)
    ├── config/
    │   └── db.config.js     # MySQL Database configuration (Ready for future DB)
    ├── routes/
    │   ├── index.js         # Central router (Mounts all 3 panels)
    │   ├── admin.routes.js  # Admin panel routes
    │   ├── agent.routes.js  # Agent panel routes
    │   └── user.routes.js   # User panel routes
    ├── controllers/
    │   ├── admin/
    │   │   └── auth.controller.js  # Admin logic (Register, Login, Dashboard)
    │   ├── agent/
    │   │   └── auth.controller.js  # Agent logic (Register, Login, Dashboard)
    │   └── user/
    │       └── auth.controller.js  # User logic (Register, Login, Profile)
    ├── middlewares/
    │   ├── admin.middleware.js     # Admin verification / logs
    │   ├── agent.middleware.js     # Agent verification / logs
    │   └── user.middleware.js      # User verification / logs
    └── utils/
        └── apiResponse.js          # Reusable API response helpers
```

---

##  Industry Naming Standards Followed

1. **Lowercase Folders**: Linux/Git/Docker production servers case-sensitive hote hain. Isliye saare folders (`admin`, `agent`, `user`, `middlewares`) strictly lowercase hain.
2. **Dot-notation File Suffixes**: 
   - Controllers: `<feature>.controller.js` (e.g. `auth.controller.js`)
   - Routes: `<feature>.routes.js` (e.g. `admin.routes.js`)
   - Middlewares: `<role>.middleware.js` (e.g. `admin.middleware.js`)
   - Configs: `<service>.config.js` (e.g. `db.config.js`)
3. **App & Server Separation**: `app.js` (Express configuration) aur `server.js` (Port listener) ko alag rakha gaya hai jo testing aur scaling ke liye standard practice hai.

---

##  Server Run Kaise Karein

Terminal mein `Backend-1` folder ke andar:

### Development Mode (Nodemon - Auto Restart):
```bash
npm run dev
```

### Production / Normal Mode:
```bash
npm start
```

---

##  Available API Endpoints

### Base URL: `http://localhost:5000`

### 1. Admin Panel (`/api/admin`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/register` | Admin Registration (Body: `name`, `email`, `password`) |
| `POST` | `/api/admin/login` | Admin Login (Body: `email`, `password`) |
| `GET` | `/api/admin/dashboard`| Admin Dashboard |

---

### 2. Agent Panel (`/api/agent`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/agent/register` | Agent Registration (Body: `name`, `email`, `password`) |
| `POST` | `/api/agent/login` | Agent Login (Body: `email`, `password`) |
| `GET` | `/api/agent/dashboard`| Agent Dashboard |

---

### 3. User Panel (`/api/user`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/user/register` | User Registration (Body: `name`, `email`, `password`) |
| `POST` | `/api/user/login` | User Login (Body: `email`, `password`) |
| `GET` | `/api/user/profile` | User Profile |

---

## MySQL Database Kaise Connect Karein (Future Step)

Jab aapko database connect karna ho:
1. `npm install mysql2`
2. `.env` file mein credentials set karein (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
3. `src/config/db.config.js` mein pool code ko uncomment karein.
