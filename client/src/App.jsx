import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext.jsx';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';

// Pages
import Home from './pages/Home.jsx';
import Tools from './pages/Tools.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Pricing from './pages/Pricing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Contact from './pages/Contact.jsx';

// Tool Pages
import MergePDF from './pages/ToolPages/MergePDF.jsx';
import SplitPDF from './pages/ToolPages/SplitPDF.jsx';
import CompressPDF from './pages/ToolPages/CompressPDF.jsx';
import JPGtoPDF from './pages/ToolPages/JPGtoPDF.jsx';
import PDFtoJPG from './pages/ToolPages/PDFtoJPG.jsx';
import CompressImage from './pages/ToolPages/CompressImage.jsx';
import ResizeImage from './pages/ToolPages/ResizeImage.jsx';
import ConvertImage from './pages/ToolPages/ConvertImage.jsx';
import RemoveBackground from './pages/ToolPages/RemoveBackground.jsx';
import CGPA from './pages/ToolPages/CGPA.jsx';
import Attendance from './pages/ToolPages/Attendance.jsx';
import ResumeBuilder from './pages/ToolPages/ResumeBuilder.jsx';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminFiles from './pages/admin/AdminFiles.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx';
import AdminToolStats from './pages/admin/AdminToolStats.jsx';

// Placeholder for future pages
const ComingSoon = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Coming Soon</h1>
      <p className="text-gray-600">This feature is under development.</p>
    </div>
  </div>
);

function App() {
  const { isAdmin } = useAuth();

  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/contact" element={<Contact />} />

        {/* PDF Tools */}
        <Route path="/merge-pdf" element={<MergePDF />} />
        <Route path="/split-pdf" element={<SplitPDF />} />
        <Route path="/compress-pdf" element={<CompressPDF />} />
        <Route path="/jpg-to-pdf" element={<JPGtoPDF />} />
        <Route path="/pdf-to-jpg" element={<PDFtoJPG />} />

        {/* Image Tools */}
        <Route path="/compress-image" element={<CompressImage />} />
        <Route path="/resize-image" element={<ResizeImage />} />
        <Route path="/convert-image" element={<ConvertImage />} />
        <Route path="/remove-background" element={<RemoveBackground />} />

        {/* Student Tools */}
        <Route path="/cgpa" element={<CGPA />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/resume-builder" element={<ResumeBuilder />} />
        <Route path="/study-planner" element={<ComingSoon />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <AdminDashboard /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <AdminUsers /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/files"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <AdminFiles /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <AdminPayments /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <AdminAnalytics /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tool-stats"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <AdminToolStats /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cleanup"
          element={
            <ProtectedRoute requirePremium={false}>
              {isAdmin ? <ComingSoon /> : <Navigate to="/dashboard" replace />}
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
