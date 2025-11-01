import { useAuth } from "@getmocha/users-service/react";
import { Globe, LogOut, User } from "lucide-react";
import { Link, useNavigate } from "react-router";

export default function Header() {
  const { user, logout, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
              Souq Global
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/marketplace" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Marketplace
            </Link>
            <Link 
              to="/vendors" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Vendors
            </Link>
            <Link 
              to="/investors" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Investors
            </Link>
            <Link 
              to="/investment-opportunities" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Opportunities
            </Link>
            <Link 
              to="/export-assistant" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Export Assistant
            </Link>
            <Link 
              to="/training" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Training
            </Link>
            <Link 
              to="/mobile-trade" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Mobile Trade
            </Link>
            {user && (
              <Link 
                to="/dashboard" 
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Dashboard
              </Link>
            )}
            {user?.email === 'admin@souq-global.com' && (
              <Link 
                to="/admin" 
                className="text-red-600 hover:text-red-800 font-semibold transition-colors"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  {user.google_user_data.picture ? (
                    <img 
                      src={user.google_user_data.picture} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-gray-500" />
                    </div>
                  )}
                  <span className="text-sm font-medium text-gray-700">
                    {user.google_user_data.given_name || user.email}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={redirectToLogin}
                className="bg-gradient-to-r from-emerald-500 to-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:from-emerald-600 hover:to-blue-700 transition-all transform hover:scale-105"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
