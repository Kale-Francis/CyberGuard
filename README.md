# CyberGuard AI 🛡️

> **Part of the [Nexonic Industries](https://github.com/Nexonic-Industries) Open-Source Ecosystem**

**The Next-Generation Offensive Security Platform.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/nexonic/cyberguard)

🌐 **Live Demo**: [https://cyber-guard-nine.vercel.app](https://cyber-guard-nine.vercel.app)

---

CyberGuard is an advanced, AI-powered security platform that goes beyond traditional regex-based scanners. By combining **Abstract Syntax Tree (AST)** parsing with **Generative AI (Gemini Pro)**, CyberGuard understands the *logic* and *context* of your code to detect complex vulnerabilities like Race Conditions, IDOR, and Business Logic Flaws.

This repository contains the full monorepo for the CyberGuard Ecosystem:
1.  **SaaS Platform**: A Next.js/React dashboard for managing scans and subscriptions.
2.  **API Engine**: Node.js/Express backend for analysis and auto-fix generation.
3.  **IDE Extension**: A VS Code extension prototype for real-time analysis.

---

## 🚀 Key Features

### 🛡️ Deep Repository Scanning
- **Github Integration**: Connects directly to repositories via OAuth.
- **Smart Parsing**: Ignores `node_modules` and vendor files automatically.
- **Secret Detection**: Identifies leaked API keys, JWTs, and private credentials.

### 🧠 Context-Aware AI Analysis
- **Semantic Understanding**: Finds bugs that look syntactically correct but are logically flawed.
- **False Positive Reduction**: AI verifies if a detected "vulnerability" is actually reachable.

### 🔧 Auto-Fix Engine
- **Generative Patches**: creating code fixes that match your project's coding style.
- **One-Click Remediation**: Apply patches directly from the dashboard (Roadmap).

### 🚀 Public API
- **On-Demand Analysis**: Use `POST /api/v1/analyze` to check code snippets directly from your own tools.

---

## 🏗️ Architecture

The project follows a Monorepo structure optimized for **Vercel Deployment**:

```
CyberGuard/
├── client/             # Frontend (Vite + React)
│   ├── src/pages/      # Dashboard, Landing, Pricing, etc.
│   └── src/components/ # Shared UI (GlassCard, 3D elements)
├── server/             # Backend (Node.js + Express)
│   ├── src/services/   # AI, GitHub, Paystack Logic
│   └── src/routes/     # API Endpoints
├── api/                # Vercel Serverless Entry Point
└── ide-extension/      # VS Code Extension Source
```

---

## 🛠️ Getting Started

### Prerequisites
- Node.js v18+
- Supabase Account (for Auth & DB)
- Google Gemini API Key (for AI Analysis)
- Paystack Account (for Payments)
- GitHub OAuth App (for Repo Access)

### Environment Variables
Create a `.env` file in `server/` (and add to Vercel env vars):

```env
# AI Engine
GEMINI_API_KEY=your_gemini_key

# Authentication & DB
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Payments
PAYSTACK_SECRET_KEY=your_paystack_secret_key
```

### Installation

1.  **Install Root Dependencies**
    ```bash
    npm install
    ```

2.  **Install Client Dependencies**
    ```bash
    cd client && npm install
    ```

3.  **Install Server Dependencies**
    ```bash
    cd server && npm install
    ```

### Running Locally

To run the full stack (Frontend + Backend) locally:

1.  **Start Backend** (Port 3000)
    ```bash
    cd server
    npm start
    ```

2.  **Start Frontend** (Port 5173)
    ```bash
    # Open a new terminal
    cd client
    npm run dev
    ```

Visit `http://localhost:5173` to access the platform.

---

---

## ⚡ API Quickstart

Check out the [how.md](./how.md) file in the root for the full API documentation and integration guide.

## 🔌 VS Code Extension

The `ide-extension` folder contains a fully valid VS Code extension source.

1.  **Build**: `cd ide-extension && npm install`
2.  **Package**: `vsce package` (requires `vsce` installed globally)
3.  **Install**: Drag the generated `.vsix` file into VS Code.

The extension will automatically scan files on save and highlight vulnerabilities with **Red Squigglies** directly in the editor.

---

## ☁️ Deployment (Vercel)

This project is configured for **Zero-Config Vercel Deployment**.

1.  Push code to GitHub.
2.  Import repository to Vercel.
3.  Vercel will detect `Vite` for the frontend.
4.  Add the Environment Variables in the Vercel Dashboard.
5.  **Deploy**.

The `api/` directory automatically handles serverless backend functions, communicating with the static frontend served from the root.

---

## 🤝 Contributing

We welcome contributions! Please see `CONTRIBUTING.md` for details.

1.  Fork the repo
2.  Create your feature branch (`git checkout -b feature/amazing-feature`)
3.  Commit your changes (`git commit -m 'Add some amazing feature'`)
4.  Push to the branch (`git push origin feature/amazing-feature`)
5.  Open a Pull Request

---



---

**Built by Nexonic Industries.**
CHECK_SYSTEM_INTEGRITY... OK.
```
