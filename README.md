# SwiftAPI - Zero-Login HTTP Client for Developers

A lightweight, browser-based API testing tool. No account required, no installation needed — bookmark and use instantly.

## Features

- **HTTP Request Builder** — GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
- **Headers & Query Params** — Enable/disable individual rows
- **Request Body** — Raw JSON, form-data, x-www-form-urlencoded, or none
- **Response Viewer** — Status code with color, response time (ms), size (bytes), headers, JSON syntax highlighting (Prism.js)
- **Collections** — Save, organize, and reload requests; folder support
- **Postman v2.1 Import/Export** — Compatible with Postman Collection format
- **Environment Variables** — `{{variable_name}}` syntax in URL and headers; multiple environments (dev/staging/prod)
- **Request History** — Last 50 requests stored in IndexedDB
- **Keyboard Shortcut** — Ctrl/Cmd + Enter to send
- **Dark/Light Theme** — Saved to localStorage

## Development

```bash
npm install
npm run dev       # Start dev server at http://localhost:5173
npm run build     # Build for production
npm run preview   # Preview production build
```

## Usage

1. Enter a URL in the URL bar (e.g., `https://jsonplaceholder.typicode.com/posts`)
2. Select HTTP method from the dropdown
3. Add headers or query parameters as needed
4. For POST/PUT/PATCH, switch to the Body tab and select a body type
5. Press **Send** or hit **Ctrl/Cmd + Enter**
6. View the response below — status, time, size, and formatted body

## Environment Variables

Use `{{variable_name}}` anywhere in the URL or header values:

- URL: `{{base_url}}/api/v1/users`
- Header value: `Bearer {{api_token}}`

Manage environments in the left sidebar under the globe icon.

## Collections

- Create a collection with the input in the Collections panel
- Click **Save** to store the current request
- Click any saved request to load it instantly
- Use **Export** (↓ button) to download as Postman v2.1 JSON
- Use **Import** to load a Postman Collection `.json` file

## CORS Notice

This tool runs entirely in the browser. Requests are subject to browser CORS restrictions. Only APIs that include proper `Access-Control-Allow-Origin` headers will work from a browser context. For APIs without CORS headers, consider running SwiftAPI locally or using a CORS proxy.

## Privacy

All data (collections, environments, history) is stored in your browser's LocalStorage and IndexedDB. **Nothing is sent to any server.**

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS v3
- Prism.js (JSON syntax highlighting)
- idb-keyval (IndexedDB for history)
- Native Fetch API (zero HTTP library dependencies)

## Future Plans

- $29 one-time unlock: cross-device sync (Supabase), custom themes, team Collection sharing

## Feedback

- [Report a Bug](https://github.com/mvtrdmqv88-droid/swiftapi/issues/new?template=bug_report.md)
- [Request a Feature](https://github.com/mvtrdmqv88-droid/swiftapi/issues/new?template=feature_request.md)

---

Made with ❤️ by FixItDev
