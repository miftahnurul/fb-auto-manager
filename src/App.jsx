import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Konten from './pages/Konten'
import AutoReply from './pages/AutoReply'
import Log from './pages/Log'
import Pengaturan from './pages/Pengaturan'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="konten" element={<Konten />} />
          <Route path="auto-reply" element={<AutoReply />} />
          <Route path="log" element={<Log />} />
          <Route path="pengaturan" element={<Pengaturan />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
