# OMNI FLOW — Mobile-First Enterprise Workflow Prototype

Complete Vite + React + Tailwind CSS + Capacitor project bringing together all 5 OMNI FLOW modules, unified task tracking, RBAC security controls, PII masking, and a built-in UI Theme & Workspace Customizer.

## 1. Run Locally in Browser
```bash
npm install
npm run dev
```

## 2. Build & Open in Android Studio
Make sure Android Studio and JDK 17+ are installed on your machine:

```bash
# Build production web bundle
npm run build

# Add Android native project (first time only)
npx cap add android

# Sync web assets into Android Studio project
npx cap sync android

# Launch Android Studio
npx cap open android
```

Inside Android Studio:
1. Wait for the initial Gradle sync to complete.
2. Select an Emulator (e.g., Pixel 8) or connect a physical Android device with USB Debugging enabled.
3. Click **Run ▶** (or go to **Build > Build Bundle(s) / APK(s) > Build APK(s)** to generate a standalone `.apk`).

## Simulation Notice
Live AI LLM APIs, external OCR engines, and PSTN/SIP telephony gateways require backend credentials and are explicitly presented as interactive local simulations in v1.0.
