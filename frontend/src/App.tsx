import { Route, Routes } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Verify } from './pages/Verify'
import { Dashboard } from './pages/Dashboard'
import { Quiz } from './pages/Quiz'
import { Review } from './pages/Review'
import { Corpus } from './pages/Corpus'

export default function App() {
  return (
    <div className="min-h-screen bg-canvas font-sans">
      <Nav />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/review" element={<Review />} />
        <Route path="/corpus" element={<Corpus />} />
      </Routes>
    </div>
  )
}
