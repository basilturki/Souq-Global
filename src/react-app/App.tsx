import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import HomePage from "@/react-app/pages/Home";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import DashboardPage from "@/react-app/pages/Dashboard";
import MarketplacePage from "@/react-app/pages/Marketplace";
import VendorDirectoryPage from "@/react-app/pages/VendorDirectory";
import BusinessSetupPage from "@/react-app/pages/BusinessSetup";
import ExportAssistantPage from "@/react-app/pages/ExportAssistant";
import TrainingCenterPage from "@/react-app/pages/TrainingCenter";
import MobileTradePage from "@/react-app/pages/MobileTrade";
import InvestorDirectoryPage from "@/react-app/pages/InvestorDirectory";
import InvestmentOpportunitiesPage from "@/react-app/pages/InvestmentOpportunities";
import AdminDashboardPage from "@/react-app/pages/AdminDashboard";
import ProductManagementPage from "@/react-app/pages/ProductManagement";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/vendors" element={<VendorDirectoryPage />} />
          <Route path="/setup" element={<BusinessSetupPage />} />
          <Route path="/export-assistant" element={<ExportAssistantPage />} />
          <Route path="/training" element={<TrainingCenterPage />} />
          <Route path="/mobile-trade" element={<MobileTradePage />} />
          <Route path="/investors" element={<InvestorDirectoryPage />} />
          <Route path="/investment-opportunities" element={<InvestmentOpportunitiesPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/products/manage" element={<ProductManagementPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
