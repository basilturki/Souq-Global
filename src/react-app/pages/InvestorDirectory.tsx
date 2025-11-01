import { useEffect, useState } from "react";
import { Building2, Globe, DollarSign, Star, Users, TrendingUp } from "lucide-react";
import Header from "@/react-app/components/Header";
import { Investor } from "@/shared/types";

export default function InvestorDirectory() {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvestors();
  }, []);

  const fetchInvestors = async () => {
    try {
      const response = await fetch("/api/investors");
      if (response.ok) {
        const data = await response.json();
        setInvestors(data);
      }
    } catch (error) {
      console.error("Failed to fetch investors:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Meet Our Verified Investors
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Connect with experienced investors who are actively looking to fund Saudi export businesses and growth opportunities.
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{investors.length}</p>
            <p className="text-gray-600">Active Investors</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">500M+</p>
            <p className="text-gray-600">SAR Available</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">50+</p>
            <p className="text-gray-600">Businesses Funded</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">15%</p>
            <p className="text-gray-600">Avg. ROI</p>
          </div>
        </div>

        {/* Investors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {investors.map((investor) => (
            <div key={investor.id} className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-semibold text-gray-900">{investor.name}</h3>
                    {investor.company_name && (
                      <p className="text-gray-600 text-sm">{investor.company_name}</p>
                    )}
                  </div>
                  {investor.is_verified && (
                    <div className="ml-auto">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <Star className="w-3 h-3 mr-1" />
                        Verified
                      </span>
                    </div>
                  )}
                </div>

                {investor.bio && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{investor.bio}</p>
                )}

                <div className="space-y-2 mb-4">
                  {investor.investment_focus && (
                    <div className="flex items-center text-sm">
                      <TrendingUp className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-gray-600">Focus: {investor.investment_focus}</span>
                    </div>
                  )}
                  
                  {investor.minimum_investment_amount && investor.maximum_investment_amount && (
                    <div className="flex items-center text-sm">
                      <DollarSign className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-gray-600">
                        {investor.minimum_investment_amount.toLocaleString()} - {investor.maximum_investment_amount.toLocaleString()} {investor.currency}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center text-sm">
                    <Users className="w-4 h-4 text-gray-400 mr-2" />
                    <span className="text-gray-600">{investor.total_investments_made} investments made</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 text-white py-2 px-4 rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all font-medium">
                    Contact Investor
                  </button>
                  {investor.website && (
                    <a
                      href={investor.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {investors.length === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              No Investors Yet
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Be among the first investors to join our platform and discover amazing Saudi export businesses.
            </p>
            <button className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-600 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all transform hover:scale-105">
              Become an Investor
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
