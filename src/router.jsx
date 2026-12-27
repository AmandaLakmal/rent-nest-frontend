import { createBrowserRouter } from 'react-router'
import PublicLayout from './layouts/PublicLayout'

// Each page is loaded only when it is opened.
const page = (load) => async () => ({ Component: (await load()).default })

export const routes = [
  {
    element: <PublicLayout />,
    HydrateFallback: () => null,
    children: [
      { path: '/', lazy: page(() => import('./pages/public/ListingsPage')) },
      { path: '*', lazy: page(() => import('./pages/public/NotFoundPage')) },
    ],
  },
]

export const router = createBrowserRouter(routes)
