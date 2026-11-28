# Campus Connect - Mobile & Web App 📱

This is the cross-platform frontend for the **Campus Connect** system, built with **React Native**, **Expo (SDK 54)**, and **Expo Router**.

## ✨ Features
- **Role-Based Dashboards**: Tailored views for Administrators, Faculty, and Students.
- **Attendance**: Students track attendance compliance; Faculty mark attendance.
- **Results & SPI**: Detailed view of SPI and subject-wise performance.
- **Assignments & Materials**: Upload and manage coursework submissions and study materials.
- **Leaves & Feedback**: Apply for leave and submit campus feedback.
- **Notifications**: Real-time push notifications via Expo.

## 🛠️ Tech Stack
- **Framework**: Expo (`~54.0.34`), React Native (`0.81.5`), React (`19.1.0`)
- **Routing**: Expo Router (`~6.0.23`, file-based)
- **Language**: TypeScript (`~5.9.2`)
- **Animations & Icons**: `react-native-reanimated`, `@expo/vector-icons`

## 🚀 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Copy `.env.example` to `.env` and set your backend URL (without a trailing slash or `/api`):
   ```env
   EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
   ```

3. **Run the App**:
   ```bash
   npx expo start
   ```

## 🏗️ Build & Quality Commands

```bash
# Export static production web build to dist/
npm run build

# Run ESLint
npm run lint

# Run TypeScript type checking
npm run typecheck
```

## 📂 Structure
- `app/`: Expo Router screens and role-based layouts (`(admin)`, `(faculty)`, `(student)`).
- `components/`: Reusable UI components.
- `constants/`: Static configuration and constants.
- `context/`: Auth and Theme context providers.
- `hooks/`: Custom hooks.
- `lib/`: API client (`axios`) and helper utilities.
- `theme/`: Global styles and color palettes.
- `types/`: Shared TypeScript definitions.

---

For the full project documentation, backend setup, and CI/CD pipeline, please refer to the [Root README](../README.md).
