import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AlertPanel from './components/AlertPanel';
import ReportModal from './components/ReportModal';
import RouteSuggestor from './components/RouteSuggestor';
import RoutePanel from './components/RoutePanel';
import Chatbot from './components/Chatbot';
import Map from './components/Map';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './pages/Dashboard';

function MainApp() {
  const [showModal, setShowModal] = useState(false);
  const [newIncident, setNewIncident] = useState(null);
  const [selectedRoad, setSelectedRoad] = useState(null);
  const [activeTab, setActiveTab] = useState('map');
  const [showingRoutePlanner, setShowingRoutePlanner] = useState(false);
  const mapRef = useRef(); // 🔥 create ref for the map

  const handleRoutePlannerClick = () => {
    setShowingRoutePlanner(!showingRoutePlanner);
    if (!showingRoutePlanner) setActiveTab('routes');
    else setActiveTab('map');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Navbar
        onReportClick={() => setShowModal(true)}
        onRoutePlannerClick={handleRoutePlannerClick}
        showingRoutePlanner={showingRoutePlanner}
      />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <AlertPanel newIncident={newIncident} />
        <div style={{ flex: 1, height: '100%' }}>
          {/* Map – always mounted, hidden when not on map tab */}
          <div style={{ display: activeTab === 'map' ? 'block' : 'none', height: '100%', width: '100%' }}>
            <Map ref={mapRef} onRoadClick={setSelectedRoad} />
          </div>

          {activeTab === 'routes' && <RouteSuggestor />}
          {activeTab === 'chatbot' && <Chatbot mapRef={mapRef} />}
        </div>
      </div>
      <RoutePanel road={selectedRoad} onClose={() => setSelectedRoad(null)} />
      {showModal && <ReportModal onClose={() => setShowModal(false)} onSubmit={setNewIncident} />}
    </div>
  );
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/" element={<ProtectedRoute><MainApp /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;