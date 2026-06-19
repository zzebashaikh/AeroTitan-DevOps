import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Shipments from './pages/Shipments';
import Aircraft from './pages/Aircraft';
import Telemetry from './pages/Telemetry';
import SystemHealth from './pages/SystemHealth';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/shipments" element={<Shipments />} />
            <Route path="/aircraft" element={<Aircraft />} />
            <Route path="/telemetry" element={<Telemetry />} />
            <Route path="/health" element={<SystemHealth />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
