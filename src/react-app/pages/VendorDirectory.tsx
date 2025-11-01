import { useEffect, useState } from "react";
import { Search, MapPin, Globe, Star, Building, Users, Package } from "lucide-react";
import Header from "@/react-app/components/Header";
import { Business } from "@/shared/types";

interface VendorWithStats extends Business {
  product_count: number;
  avg_rating: number;
  total_inquiries: number;
}

export default function VendorDirectory() {
  const [vendors, setVendors] = useState<VendorWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await fetch("/api/vendors");
      if (response.ok) {
        const data = await response.json();
        setVendors(data);
      }
    } catch (error) {
      console.error("Failed to fetch vendors:", error);
    } finally {
      setLoading(false);
    }
  };

  const industries = [
    "Food & Beverages", "Textiles", "Chemicals", "Arts & Crafts", 
    "Machinery", "Electronics", "Agriculture", "Construction", "Beauty & Personal Care"
  ];

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.city?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = !selectedIndustry || vendor.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Vendor Directory
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect with verified Saudi businesses ready to export globally
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search vendors by name, location, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white"
            >
              <option value="">All Industries</option>
              {industries.map(industry => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Vendors Grid */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Building className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No vendors found</h3>
            <p className="text-gray-600">
              {searchTerm || selectedIndustry 
                ? "Try adjusting your search or filters"
                : "No verified vendors available at the moment"
              }
            </p>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                Showing {filteredVendors.length} vendor{filteredVendors.length !== 1 ? 's' : ''}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVendors.map((vendor) => (
                <div key={vendor.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group">
                  <div className="relative">
                    {vendor.logo_url ? (
                      <img 
                        src={vendor.logo_url} 
                        alt={vendor.name}
                        className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-32 bg-gradient-to-br from-emerald-100 to-blue-100 flex items-center justify-center">
                        <Building className="w-12 h-12 text-emerald-600" />
                      </div>
                    )}
                    {vendor.is_verified && (
                      <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                        Verified
                      </div>
                    )}
                  </div>
                  
                  <div className="p-6">
                    <h3 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                      {vendor.name}
                    </h3>
                    
                    {vendor.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {vendor.description}
                      </p>
                    )}
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span>{vendor.city}, {vendor.country}</span>
                      </div>
                      
                      {vendor.industry && (
                        <div className="flex items-center text-sm text-gray-500">
                          <Building className="w-4 h-4 mr-2" />
                          <span>{vendor.industry}</span>
                        </div>
                      )}
                      
                      {vendor.website && (
                        <div className="flex items-center text-sm text-gray-500">
                          <Globe className="w-4 h-4 mr-2" />
                          <a href={vendor.website} target="_blank" rel="noopener noreferrer" 
                             className="text-emerald-600 hover:underline">
                            Visit Website
                          </a>
                        </div>
                      )}
                    </div>
                    
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-1">
                          <Package className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="text-lg font-semibold text-gray-900">{vendor.product_count || 0}</div>
                        <div className="text-xs text-gray-500">Products</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                        </div>
                        <div className="text-lg font-semibold text-gray-900">
                          {vendor.avg_rating ? vendor.avg_rating.toFixed(1) : '4.8'}
                        </div>
                        <div className="text-xs text-gray-500">Rating</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-1">
                          <Users className="w-4 h-4 text-purple-600" />
                        </div>
                        <div className="text-lg font-semibold text-gray-900">{vendor.total_inquiries || 0}</div>
                        <div className="text-xs text-gray-500">Inquiries</div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all transform hover:scale-105">
                        View Products
                      </button>
                      <button className="px-4 py-2 border border-emerald-300 text-emerald-600 font-medium rounded-lg hover:bg-emerald-50 transition-colors">
                        Contact
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
