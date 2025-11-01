import { useEffect, useState } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { TrendingUp, Calendar, Users, DollarSign, Target, Building2, Clock } from "lucide-react";
import Header from "@/react-app/components/Header";
import { InvestmentOpportunity } from "@/shared/types";

export default function InvestmentOpportunities() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState<InvestmentOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    try {
      const response = await fetch("/api/investment-opportunities");
      if (response.ok) {
        const data = await response.json();
        setOpportunities(data);
      }
    } catch (error) {
      console.error("Failed to fetch opportunities:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number | null, currency: string) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'SAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProgressPercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Investment Opportunities
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover high-potential Saudi export businesses seeking investment partners for growth and international expansion.
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{opportunities.length}</p>
            <p className="text-gray-600">Active Opportunities</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(opportunities.reduce((sum, opp) => sum + (opp.funding_goal || 0), 0), 'SAR')}
            </p>
            <p className="text-gray-600">Total Funding Sought</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {opportunities.length > 0 ? 
                Math.round(opportunities.reduce((sum, opp) => sum + (opp.expected_roi || 0), 0) / opportunities.length) + '%' : 
                'N/A'}
            </p>
            <p className="text-gray-600">Avg. Expected ROI</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {opportunities.reduce((sum, opp) => sum + (opp.investor_count || 0), 0)}
            </p>
            <p className="text-gray-600">Total Investors</p>
          </div>
        </div>

        {/* Opportunities Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {opportunities.map((opportunity) => (
            <div key={opportunity.id} className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{opportunity.title}</h3>
                    <div className="flex items-center text-sm text-gray-600">
                      <Building2 className="w-4 h-4 mr-1" />
                      {(opportunity as any).business_name} • {(opportunity as any).city}, {(opportunity as any).country}
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                    opportunity.investment_type === 'equity' ? 'bg-blue-100 text-blue-800' :
                    opportunity.investment_type === 'loan' ? 'bg-green-100 text-green-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {opportunity.investment_type}
                  </span>
                </div>

                {opportunity.description && (
                  <p className="text-gray-600 mb-4 line-clamp-3">{opportunity.description}</p>
                )}

                {/* Funding Progress */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Funding Progress</span>
                    <span className="text-sm text-gray-600">
                      {getProgressPercentage(opportunity.current_funding, opportunity.funding_goal).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getProgressPercentage(opportunity.current_funding, opportunity.funding_goal)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center mt-2 text-sm">
                    <span className="text-gray-600">
                      Raised: {formatCurrency(opportunity.current_funding, opportunity.currency)}
                    </span>
                    <span className="text-gray-900 font-medium">
                      Goal: {formatCurrency(opportunity.funding_goal, opportunity.currency)}
                    </span>
                  </div>
                </div>

                {/* Investment Details */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="flex items-center text-sm text-gray-600 mb-1">
                      <DollarSign className="w-4 h-4 mr-1" />
                      Min Investment
                    </div>
                    <p className="font-semibold text-gray-900">
                      {opportunity.minimum_investment ? 
                        formatCurrency(opportunity.minimum_investment, opportunity.currency) : 
                        'No minimum'}
                    </p>
                  </div>
                  
                  <div>
                    <div className="flex items-center text-sm text-gray-600 mb-1">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      Expected ROI
                    </div>
                    <p className="font-semibold text-gray-900">
                      {opportunity.expected_roi ? `${opportunity.expected_roi}%` : 'TBD'}
                    </p>
                  </div>
                  
                  <div>
                    <div className="flex items-center text-sm text-gray-600 mb-1">
                      <Clock className="w-4 h-4 mr-1" />
                      Term
                    </div>
                    <p className="font-semibold text-gray-900">
                      {opportunity.investment_term_months ? 
                        `${opportunity.investment_term_months} months` : 
                        'Flexible'}
                    </p>
                  </div>
                  
                  <div>
                    <div className="flex items-center text-sm text-gray-600 mb-1">
                      <Users className="w-4 h-4 mr-1" />
                      Investors
                    </div>
                    <p className="font-semibold text-gray-900">{opportunity.investor_count}</p>
                  </div>
                </div>

                {opportunity.deadline_date && (
                  <div className="flex items-center text-sm text-gray-600 mb-4">
                    <Calendar className="w-4 h-4 mr-1" />
                    Deadline: {new Date(opportunity.deadline_date).toLocaleDateString()}
                  </div>
                )}

                <div className="flex space-x-3">
                  <button className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 text-white py-2 px-4 rounded-lg hover:from-green-600 hover:to-blue-700 transition-all font-medium">
                    Invest Now
                  </button>
                  <button className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {opportunities.length === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Target className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              No Investment Opportunities
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Investment opportunities will appear here once businesses start seeking funding for growth and expansion.
            </p>
            {user && (
              <button className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-blue-700 transition-all transform hover:scale-105">
                Create Investment Opportunity
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
