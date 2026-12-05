# 🚀 DEV-HABITS — AI-Powered Habit Tracker

DEV-HABITS is a full-stack MERN habit-tracking application powered by Google Gemini AI. It helps users build better routines, track daily and weekly habits, monitor consistency, analyse progress and receive personalised AI-powered coaching.

The application combines habit tracking, analytics and intelligent recommendations in one platform.

---

## ✨ Features

### 1. Authentication & User Management
- Secure user registration and login.
- Password hashing using bcryptjs.
- JWT authentication with HttpOnly cookies.
- Protected application routes.
- Profile and email updates.
- Secure password changes.

### 2. Habit Management
- Create and manage personal habits.
- Track daily and weekly habits.
- Mark habits as completed.
- Search and filter habits.
- Prevent duplicate habit creation.
- Monitor current and longest streaks.

### 3. Dashboard & Analytics
- Personalised dashboard.
- Total habits and streak statistics.
- Weekly completion rate.
- Weekly activity charts.
- Individual habit performance.
- 90-day GitHub-style activity heatmap.

### 4. Google Gemini AI Features

**AI Weekly Progress Report**
- Analyses actual weekly habit performance.
- Identifies successful habits and areas for improvement.
- Generates personalised recommendations.

**AI Habit Suggestion Wizard**
- Interactive three-step habit recommendation process.
- Generates suggestions based on personal goals and routines.
- Allows users to add suggested habits directly.

**AI Streak Recovery Coach**
- Analyses interrupted or stalled habit streaks.
- Provides encouraging recovery strategies.
- Suggests realistic restarting goals.

**AI Habit Analysis Chat**
- Interactive AI habit coaching.
- Answers questions using the authenticated user's habit statistics.
- Provides personalised productivity suggestions.

**AI Morning Motivation**
- Generates personalised daily motivation.
- Provides one practical action for the day.
- Includes daily caching and refresh limits.

### 5. Settings & Profile
- Update name and email.
- Change password securely.
- View account information.
- Logout functionality.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs, HttpOnly Cookies |
| AI Integration | Google Gemini API, @google/genai |
| Routing | React Router DOM |
| API Communication | Axios |
| Charts | Recharts |
| Icons | Lucide React |

---

## 🏗️ Project Architecture

```text
AI-habit-tracker/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Local Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd AI-habit-tracker
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example`.

Configure:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `frontend/.env.example`.

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

`http://localhost:5173`

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/me` | Get authenticated user |
| PATCH | `/api/auth/profile` | Update profile |
| PATCH | `/api/auth/password` | Change password |

### Habits & Analytics

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/habits` | Create habit |
| GET | `/api/habits` | Get user habits |
| PUT | `/api/habits/:id` | Update habit |
| DELETE | `/api/habits/:id` | Delete habit |
| PATCH | `/api/habits/:id/toggle` | Toggle completion |
| GET | `/api/habits/analytics` | Get habit analytics |

### AI Features

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/habits/ai/weekly-report` | AI weekly report |
| POST | `/api/habits/ai/suggestions` | AI habit suggestions |
| GET | `/api/habits/ai/streak-recovery` | AI streak recovery |
| POST | `/api/habits/ai/chat` | AI habit analysis chat |
| GET | `/api/habits/ai/motivation` | AI morning motivation |

All habit and AI endpoints require authentication.

---
## 📸 Application Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Weekly Analytics & 90-Day Heatmap
![Weekly Analytics](docs/screenshots/weeklyoverview.png)

### AI Habit Suggestion Wizard
![Habit Wizard](docs/screenshots/habit-wizard.png)

### AI Streak Recovery Coach
![Streak Recovery](docs/screenshots/streak-recovery.png)

### AI Habit Analysis Chat
![AI Chat](docs/screenshots/ai-chat.png)

### Settings & Profile
![Settings](docs/screenshots/settings.png)


## 🔐 Environment Variables & Security

Never commit actual environment files or credentials.

The following files must remain private:

- `backend/.env`
- `frontend/.env`

Use the provided `.env.example` files as templates.

Keep MongoDB credentials, JWT secrets and Gemini API keys secure.

Configure production CORS and database network access carefully.

---

## 🌐 Deployment

DEV-HABITS is designed for deployment using:

| Component | Suggested Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI | Google Gemini API |

Deployment requires production environment variables, appropriate CORS configuration, secure cookie settings and a production API URL.

Detailed deployment instructions will be added after the production configuration is verified.

---

## 🚀 Future Improvements

- Persistent AI chat history.
- Saved weekly reports.
- Habit reminders and notifications.
- Advanced productivity analytics.
- Progressive Web App support.
- Automated unit and integration testing.

---

## 👨‍💻 Author

**Devesh Dadi**

B.Tech — Electronics & Communication Engineering

---

## ⭐ Project

DEV-HABITS demonstrates the integration of full-stack web development, database management, authentication, analytics and generative AI to create a practical productivity application.

If you find this project interesting, consider giving the repository a star!