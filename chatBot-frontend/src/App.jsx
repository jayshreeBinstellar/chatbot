import { Routes, Route } from 'react-router-dom'
import SignIn from './pages/auth/SignIn'
import ChatBot from './layout/dashboard/ChatBot'
// import Main from './layout/auth/Main'
import ProtectedRoute from './components/ProtectedRoute'
import SignUp from './pages/auth/SignUp'
import PublicRoute from './components/PublicRoute'

function App() {
  return (
    <Routes>

      {/* Public Auth Pages */}
        {/* <Route path="/" element={<PublicRoute><Main /></PublicRoute>} /> */}

      <Route path="/signin" element={<PublicRoute><SignIn/></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignUp/></PublicRoute>} />
      {/* Protected ChatBot Route */}
      <Route path="/chat" element={ <ProtectedRoute><ChatBot/></ProtectedRoute> }
      />
    </Routes>
  )
}

export default App
