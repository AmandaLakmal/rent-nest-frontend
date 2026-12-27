# RentNest frontend

React, Vite and Tailwind CSS.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5173. The landing page works without the backend. Sign-up and login need it: see the README in `rent-nest-backend`.

If the backend is not on port 8080, set its address first: `$env:BACKEND_URL = "http://localhost:8081"`.

## Check before a merge

```powershell
npm run lint
npm test
npm run build
```

For the live site, build with `VITE_APP_DOMAIN` set to the main domain.
