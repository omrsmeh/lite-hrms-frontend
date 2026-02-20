# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


Open a **new terminal window**, then:

```bash
# Navigate to the frontend folder
cd frontend
```

#### a. Install Node.js dependencies

```bash
npm install
```

#### b. Configure environment variables

Open `frontend/.env` and make sure it points to the backend:

```env
VITE_API_URL=http://localhost:8000
```

#### c. Start the frontend dev server

```bash
npm run dev
```

✅ Frontend will be live at: **`http://localhost:5173`**

---

## 👤 Admin Setup

> **ℹ️ The frontend has NO login page.** Opening `http://localhost:5173` goes directly to the Dashboard — no credentials needed in the UI. This is by design (single admin, no auth required per spec).