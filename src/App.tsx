import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { PlaceholderPage } from './pages/PlaceholderPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/our-story" element={<PlaceholderPage title="Our Story" />} />
        <Route path="/events" element={<PlaceholderPage title="Events" />} />
        <Route path="/wedding-party" element={<PlaceholderPage title="Wedding Party" />} />
        <Route path="/gallery" element={<PlaceholderPage title="Gallery" />} />
        <Route path="/travel" element={<PlaceholderPage title="Travel" />} />
        <Route path="/registry" element={<PlaceholderPage title="Registry" />} />
        <Route path="/rsvp" element={<PlaceholderPage title="RSVP" />} />
      </Route>
    </Routes>
  )
}