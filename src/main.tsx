import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { AuthProvider } from './auth'
import Layout from './Layout'
import Home from './pages/Home'
import ListingPage from './pages/Listing'
import SignIn from './pages/SignIn'
import Staff from './pages/Staff'
import Trips from './pages/Trips'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="l/:id" element={<ListingPage />} />
            <Route path="signin" element={<SignIn />} />
            <Route path="trips" element={<Trips />} />
            <Route path="staff" element={<Staff />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
