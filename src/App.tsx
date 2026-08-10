import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { StoryPage } from './pages/StoryPage'
import { EventsPage } from './pages/EventsPage'
import { PartyPage } from './pages/PartyPage'
import { GalleryPage } from './pages/GalleryPage'
import { TravelPage } from './pages/TravelPage'
import { RegistryPage } from './pages/RegistryPage'
import { RsvpPage } from './pages/RsvpPage'
import { VerifyPage } from './pages/VerifyPage'
import { AdminPage } from './pages/admin/AdminPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/our-story" element={<StoryPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/wedding-party" element={<PartyPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/travel" element={<TravelPage />} />
        <Route path="/registry" element={<RegistryPage />} />
        <Route path="/rsvp" element={<RsvpPage />} />
        <Route path="/verify/:code" element={<VerifyPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<HomePage />} />
      </Route>
    </Routes>
  )
}