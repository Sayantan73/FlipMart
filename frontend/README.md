# React + TypeScript + Vite

## Authentication API

The account link opens the sign-in screen. Authentication uses cookie-based sessions so the backend can keep the session in an `HttpOnly` cookie; the browser sends it with requests using `credentials: include`.

Set `VITE_API_BASE_URL` to the API base URL, including `/api`. Local development defaults to `/api` and uses the Vite proxy; production builds use the deployed backend URL configured in `.env.production`. This value is public configuration, not a place for secrets. The frontend expects:

- `POST /auth/login` with `{ "email": "...", "password": "..." }`, returning `{ "user": { "id": "...", "name": "...", "email": "..." } }` and setting the session cookie.
- `GET /auth/me` returning the same `{ "user": ... }` shape, or `401` when signed out.
- `POST /auth/logout` clearing the session cookie and returning any successful status.

For cross-origin APIs, set the backend `FRONTEND_ORIGIN` to the exact deployed frontend origin (without a trailing slash). Since authentication uses cookies, configure `COOKIE_SAME_SITE` and `COOKIE_SECURE` for the deployment; cross-site frontend/backend deployments require `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true`. Keep the backend CORS allowlist restricted to your frontend origin. The frontend shows API error responses in the account screen.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
