import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import Recommend from './pages/Recommend'
import Editor from './pages/Editor'
import Share from './pages/Share'
import Jobs from './pages/Jobs'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'recommend', element: <Recommend /> },
      { path: 'edit/:id', element: <Editor /> },
      { path: 'share/:token', element: <Share /> },
      { path: 'jobs', element: <Jobs /> },
    ]
  },
])

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)

