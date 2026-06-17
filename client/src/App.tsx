import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RequestService from './pages/RequestService';
import VehicleStatus from './pages/VehicleStatus';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import ServiceRequests from './pages/ServiceRequests';
import VehicleStatusManager from './pages/VehicleStatusManager';
import Employees from './pages/Employees';
import Inventory from './pages/Inventory';
import Schedule from './pages/Schedule';
import Settings from './pages/Settings';
import Reports from './pages/Reports';
import Login from './pages/Login';
import About from './pages/About';
import Contact from './pages/Contact';
import Feedback from './pages/Feedback';
import PublicLayout from './components/PublicLayout';
import TrackOrder from './components/TrackOrder';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { UserProfileProvider } from './contexts/UserProfileContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <UserProfileProvider>
        <ToastContainer theme="dark" position="bottom-right" />
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Public Routes */}
            <Route path="/" element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            } />

            <Route path="/about" element={
              <PublicLayout>
                <About />
              </PublicLayout>
            } />
            
            <Route path="/contact" element={
              <PublicLayout>
                <Contact />
              </PublicLayout>
            } />

            <Route path="/track" element={
              <PublicLayout>
                <TrackOrder />
              </PublicLayout>
            } />

            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/request-service" element={<RequestService />} />
                      <Route path="/my-vehicles" element={<VehicleStatus />} />
                      <Route path="/feedback" element={<Feedback />} />
                      <Route path="/customers" element={<Customers />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/requests" element={<ServiceRequests />} />
                      <Route path="/status" element={<VehicleStatusManager />} />
                      <Route path="/employees" element={<Employees />} />
                      <Route path="/inventory" element={<Inventory />} />
                      <Route path="/schedule" element={<Schedule />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/reports" element={<Reports />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </UserProfileProvider>
    </AuthProvider>
  );
}

export default App;
