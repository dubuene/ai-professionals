import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AdminGuard from './components/AdminGuard';
import PublicListingPage from './pages/PublicListingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicListingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminDashboardPage />
            </AdminGuard>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
