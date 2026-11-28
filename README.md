# Campus Connect 🎓

**Campus Connect** is a full-stack academic management ecosystem designed to streamline the educational experience for students, faculty, and administrators. Built with a Django REST Framework backend and an Expo (React Native) cross-platform frontend (iOS, Android, and Web), it provides real-time access to grades, attendance, assignments, leave requests, feedback, and campus-wide announcements.

![Campus Connect Mockup](assets/mockup.png)

## 🚀 Key Features

### 👤 User Roles
- **Administrators**: Manage students, faculty, departments, courses, subjects, announcements, leave approvals, and system-wide configurations.
- **Faculty**: Mark attendance, publish results with customizable max marks, upload study materials, manage assignments/submissions, and apply for leave.
- **Students**: View real-time attendance, check academic results (SPI), submit assignments, access study materials, submit feedback, and apply for leave.

### 📊 Academic & Campus Modules
- **Result Management & SPI**: Support for normalized performance tracking with custom maximum marks and automated Semester Performance Index (SPI) calculations.
- **Attendance System**: Interactive attendance marking and visual compliance tracking.
- **Assignments & Study Materials**: Upload, distribute, and submit coursework files.
- **Leave & Feedback**: Built-in leave application/approval workflows and student feedback submission.
- **Announcements & Notifications**: Centralized notice board with Expo Push Notification support.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React Native `0.81`, Expo `~54.0`, Expo Router `~6.0`, TypeScript `~5.9`, React `19.1`, Reanimated |
| **Backend** | Django `5.2`, Django REST Framework, SimpleJWT (`djangorestframework-simplejwt`), `django-cors-headers` |
| **Database** | SQLite (Development) / PostgreSQL (Recommended for Production) |
| **CI/CD** | GitHub Actions (`.github/workflows/ci.yml`) |

---

## 🏗️ Project Structure

```text
Campus-connect-app/
├── .github/
│   └── workflows/
│       └── ci.yml            # GitHub Actions CI pipeline (Django checks + Expo web build)
├── .gitignore                # Root gitignore for Python, Django, Node, Expo, and local env files
├── campus-connect-app/       # React Native / Expo Frontend (Mobile + Web)
├── campus_connect/           # Django REST API Backend
└── README.md
```

---

## 🚦 Getting Started

### 1. Backend Setup (`campus_connect`)

```bash
cd campus_connect

# Create and activate a virtual environment
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Apply database migrations
python manage.py migrate

# Create an admin superuser (optional)
python manage.py createsuperuser

# Start the development server
python manage.py runserver 0.0.0.0:8000
```

### 2. Frontend Setup (`campus-connect-app`)

```bash
cd campus-connect-app

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env and set EXPO_PUBLIC_API_URL to your backend URL (e.g., http://127.0.0.1:8000 or your LAN IP)

# Start the Expo dev server
npx expo start
```

---

## 🏗️ Build & Verification Commands

### Frontend (`campus-connect-app/`)
| Command | Purpose |
| :--- | :--- |
| `npm run build` | Exports the production static web bundle (`expo export --platform web`) to `dist/` |
| `npm run lint` | Runs ESLint via `expo lint` |
| `npm run typecheck` | Runs TypeScript compiler checks (`tsc --noEmit`) |
| `npm start` | Starts the Expo development server |

### Backend (`campus_connect/`)
| Command | Purpose |
| :--- | :--- |
| `python manage.py check` | Runs Django system & configuration checks |
| `python manage.py makemigrations --check --dry-run` | Verifies no uncreated model migrations exist |
| `python manage.py test` | Runs Django test suite |

---

## 🔄 Git Pipeline (CI/CD)

This repository includes a GitHub Actions workflow at [`.github/workflows/ci.yml`](.github/workflows/ci.yml) that runs automatically on every `push` and `pull_request` to `main` or `master`:

1. **Backend Job (`backend`)**: Sets up Python 3.12, installs `campus_connect/requirements.txt`, runs `manage.py check`, verifies migrations, and runs `manage.py test`.
2. **Frontend Job (`frontend`)**: Sets up Node.js 20, runs `npm ci`, runs `npm run lint` and `npm run typecheck`, builds the static web bundle via `npm run build`, and uploads `campus-connect-app/dist` as a build artifact (`campus-connect-web-dist`).

### Hosting Notes
- **Frontend Web (`campus-connect-app/dist`)**: Deploy the `dist/` output from `npm run build` (or from the GitHub Actions artifact) to Vercel, Netlify, Cloudflare Pages, or GitHub Pages. Set `EXPO_PUBLIC_API_URL` in your hosting/GitHub repository variables to your live backend URL.
- **Mobile Builds**: Use [EAS Build](https://docs.expo.dev/build/introduction/) (`npx eas build`) for Android APK/AAB and iOS IPA builds.
- **Backend (`campus_connect`)**: Deploy to Render, Railway, Fly.io, or a VPS with Gunicorn/WSGI, PostgreSQL, `DEBUG=False`, a secure `SECRET_KEY`, and restricted `ALLOWED_HOSTS` / `CORS_ALLOWED_ORIGINS`.

> **Important Git Note**: If `campus-connect-app/.git` exists locally from initial Expo scaffolding, remove that nested `.git` folder before committing at the repository root so Git tracks the frontend files directly instead of as an uninitialized submodule.

---

## 📝 License
This project is for academic and demonstration purposes.

---

*Developed with ❤️ for better campus management.*
