# Campus Connect - Backend API ⚙️

The backend for **Campus Connect** is a **Django REST Framework** API that handles academic logic, user authentication, role-based access control, and data persistence.

## 🚀 Features
- **RESTful API**: Endpoints for all campus operations across 8 Django apps.
- **JWT Authentication**: Secure login and token refresh via `djangorestframework-simplejwt`.
- **Automated Calculations**: SPI calculation logic and attendance percentage tracking.
- **Notification Service**: Integration with Expo Push API (`requests`) for mobile alerts.

## 🛠️ Tech Stack
- **Framework**: Django 5.2
- **API**: Django REST Framework (DRF)
- **Auth**: `djangorestframework-simplejwt`
- **Database**: SQLite (Development) / PostgreSQL (Production recommended)
- **CORS**: `django-cors-headers`

## 🚦 Getting Started

1. **Setup Virtual Environment**:
   ```bash
   python -m venv venv
   # Windows: venv\Scripts\activate
   # macOS/Linux: source venv/bin/activate
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Database Migrations**:
   ```bash
   python manage.py migrate
   ```

4. **Create Admin User (Optional)**:
   ```bash
   python manage.py createsuperuser
   ```

5. **Run Server**:
   ```bash
   python manage.py runserver 0.0.0.0:8000
   ```

## ✅ Verification Commands

```bash
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

## 📂 App Modules
- `users/`: Custom user models (`AUTH_USER_MODEL = 'users.User'`) and JWT authentication.
- `academics/`: Departments, courses, semesters, and subject management.
- `attendance/`: Real-time attendance marking and tracking.
- `results/`: Grading, SPI calculations, and performance metrics.
- `assignments/`: Assignment uploads, study materials, and submission management.
- `announcements/`: Campus-wide notice board and push notifications.
- `leaves/`: Student and faculty leave requests and approvals.
- `feedback/`: Student feedback submission and review.

---

For the full project documentation and CI/CD setup, please refer to the [Root README](../README.md).
