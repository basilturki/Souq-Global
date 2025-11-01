import { useEffect, useState } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { 
  Shield, Users, Building2, Package, MessageSquare, 
  TrendingUp, CheckCircle, AlertCircle, 
  Eye, UserCheck 
} from "lucide-react";
import Header from "@/react-app/components/Header";

interface AdminStats {
  totalBusinesses: number;
  totalProducts: number;
  totalInquiries: number;
  totalInvestors: number;
  verifiedBusinesses: number;
}

interface BusinessWithStats {
  id: number;
  name: string;
  description?: string;
  city?: string;
  country: string;
  industry?: string;
  is_verified: boolean;
  product_count: number;
  inquiry_count: number;
  created_at: string;
  admin_notes?: string;
}

export default function AdminDashboard() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState<AdminStats>({
    totalBusinesses: 0,
    totalProducts: 0,
    totalInquiries: 0,
    totalInvestors: 0,
    verifiedBusinesses: 0,
  });
  const [businesses, setBusinesses] = useState<BusinessWithStats[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessWithStats | null>(null);
  const [verificationNotes, setVerificationNotes] = useState('');

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      checkAdminAccess();
    }
  }, [user, isPending, navigate]);

  const checkAdminAccess = async () => {
    try {
      // Try to fetch admin stats - if this fails, user is not admin
      const [statsResponse, businessesResponse] = await Promise.all([
        fetch("/api/admin/analytics"),
        fetch("/api/admin/users")
      ]);

      if (statsResponse.ok && businessesResponse.ok) {
        setIsAdmin(true);
        const statsData = await statsResponse.json();
        const businessesData = await businessesResponse.json();
        setStats(statsData);
        setBusinesses(businessesData);
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error("Admin access check failed:", error);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyBusiness = async (businessId: number, isVerified: boolean) => {
    try {
      const response = await fetch(`/api/admin/businesses/${businessId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_verified: isVerified,
          admin_notes: verificationNotes,
        }),
      });

      if (response.ok) {
        setBusinesses(businesses.map(business => 
          business.id === businessId 
            ? { ...business, is_verified: isVerified, admin_notes: verificationNotes }
            : business
        ));
        setSelectedBusiness(null);
        setVerificationNotes('');
        setStats(prev => ({
          ...prev,
          verifiedBusinesses: prev.verifiedBusinesses + (isVerified ? 1 : -1)
        }));
      }
    } catch (error) {
      console.error("Failed to update business verification:", error);
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600"></div>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-8">
              You don't have permission to access the admin dashboard.
            </p>
            <button 
              onClick={() => navigate("/")}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-slate-500 to-blue-600 text-white font-semibold rounded-lg hover:from-slate-600 hover:to-blue-700 transition-all"
            >
              Go to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Shield className="w-8 h-8 text-slate-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <p className="text-gray-600">Manage and oversee the Souq Global platform</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Businesses</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalBusinesses}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Verified</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.verifiedBusinesses}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Products</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalProducts}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Inquiries</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalInquiries}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Investors</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalInvestors}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Business Management */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Business Management
            </h2>
            <p className="text-gray-600 mt-1">Review and verify business accounts</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {businesses.slice(0, 10).map((business) => (
              <div key={business.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-semibold text-gray-900">{business.name}</h3>
                        {business.is_verified ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Pending
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mt-1">{business.description}</p>
                      <div className="flex items-center mt-2 space-x-4 text-sm text-gray-500">
                        <span>{business.city}, {business.country}</span>
                        {business.industry && <span>• {business.industry}</span>}
                        <span>• {business.product_count} products</span>
                        <span>• {business.inquiry_count} inquiries</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        Created: {new Date(business.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedBusiness(business);
                        setVerificationNotes(business.admin_notes || '');
                      }}
                      className="px-3 py-1 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors text-sm"
                    >
                      <Eye className="w-4 h-4 inline mr-1" />
                      Review
                    </button>
                    {!business.is_verified && (
                      <button
                        onClick={() => handleVerifyBusiness(business.id, true)}
                        className="px-3 py-1 text-green-600 border border-green-300 rounded-lg hover:bg-green-50 transition-colors text-sm"
                      >
                        <UserCheck className="w-4 h-4 inline mr-1" />
                        Verify
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {businesses.length > 10 && (
            <div className="p-6 border-t border-gray-200 text-center">
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                View All Businesses ({businesses.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Business Review Modal */}
      {selectedBusiness && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">Review Business</h3>
              <p className="text-gray-600 mt-1">{selectedBusiness.name}</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes
                </label>
                <textarea
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  placeholder="Add notes about this business review..."
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setSelectedBusiness(null);
                    setVerificationNotes('');
                  }}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                {selectedBusiness.is_verified && (
                  <button
                    onClick={() => handleVerifyBusiness(selectedBusiness.id, false)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Unverify
                  </button>
                )}
                {!selectedBusiness.is_verified && (
                  <button
                    onClick={() => handleVerifyBusiness(selectedBusiness.id, true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Verify Business
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
