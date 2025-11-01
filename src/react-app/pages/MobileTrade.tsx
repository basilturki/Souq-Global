import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { 
  Smartphone, 
  Package, 
  Truck, 
  CreditCard, 
  MessageSquare, 
  BarChart3,
  Bell,
  Search,
  Filter,
  Camera,
  QrCode,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import Header from "@/react-app/components/Header";

interface MobileOrder {
  id: number;
  product_name: string;
  buyer_country: string;
  status: string;
  value: number;
  currency: string;
  created_at: string;
}

interface MobileNotification {
  id: number;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const sampleOrders: MobileOrder[] = [
  {
    id: 1,
    product_name: "Premium Medjool Dates",
    buyer_country: "United States",
    status: "in_transit",
    value: 25000,
    currency: "SAR",
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    product_name: "Organic Argan Oil",
    buyer_country: "Germany",
    status: "customs_clearance",
    value: 15000,
    currency: "SAR",
    created_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 3,
    product_name: "Traditional Carpets",
    buyer_country: "Japan",
    status: "delivered",
    value: 45000,
    currency: "SAR",
    created_at: new Date(Date.now() - 172800000).toISOString()
  }
];

const sampleNotifications: MobileNotification[] = [
  {
    id: 1,
    type: "order_update",
    message: "Your shipment to United States has cleared customs",
    is_read: false,
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    type: "payment",
    message: "Payment of $6,250 has been received",
    is_read: false,
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 3,
    type: "inquiry",
    message: "New buyer inquiry from Canada",
    is_read: true,
    created_at: new Date(Date.now() - 7200000).toISOString()
  }
];

const mobileFeatures = [
  {
    icon: QrCode,
    title: "QR Code Scanner",
    description: "Scan product codes and shipping labels",
    color: "emerald"
  },
  {
    icon: Camera,
    title: "Document Capture",
    description: "Photo capture for invoices and certificates",
    color: "blue"
  },
  {
    icon: MapPin,
    title: "Location Tracking",
    description: "Real-time shipment location updates",
    color: "purple"
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Instant alerts for order updates",
    color: "orange"
  }
];

export default function MobileTrade() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [orders] = useState<MobileOrder[]>(sampleOrders);
  const [notifications] = useState<MobileNotification[]>(sampleNotifications);
  const [loading, setLoading] = useState(true);
  const [selectedView, setSelectedView] = useState<'dashboard' | 'orders' | 'notifications' | 'tools'>('dashboard');

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      setLoading(false);
    }
  }, [user, isPending, navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-700 bg-green-100';
      case 'in_transit': return 'text-blue-700 bg-blue-100';
      case 'customs_clearance': return 'text-yellow-700 bg-yellow-100';
      case 'preparing': return 'text-gray-700 bg-gray-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'in_transit': return <Truck className="w-4 h-4" />;
      case 'customs_clearance': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const unreadNotifications = notifications.filter(n => !n.is_read).length;

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mobile Trade Platform</h1>
          <p className="text-gray-600">Manage your entire export process from anywhere</p>
        </div>

        {/* Mobile View Selector */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {[
                { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                { key: 'orders', label: 'Orders', icon: Package },
                { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
                { key: 'tools', label: 'Mobile Tools', icon: Smartphone }
              ].map(({ key, label, icon: Icon, badge }) => (
                <button
                  key={key}
                  onClick={() => setSelectedView(key as any)}
                  className={`${
                    selectedView === key
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 relative`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                  {badge && badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {selectedView === 'dashboard' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-emerald-100 to-emerald-200 p-6 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-emerald-700 text-sm font-medium">Active Orders</p>
                        <p className="text-2xl font-bold text-emerald-800">{orders.filter(o => o.status !== 'delivered').length}</p>
                      </div>
                      <Package className="w-8 h-8 text-emerald-600" />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-6 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-700 text-sm font-medium">Monthly Revenue</p>
                        <p className="text-2xl font-bold text-blue-800">SAR 85K</p>
                      </div>
                      <CreditCard className="w-8 h-8 text-blue-600" />
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-6 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-700 text-sm font-medium">New Messages</p>
                        <p className="text-2xl font-bold text-purple-800">{unreadNotifications}</p>
                      </div>
                      <MessageSquare className="w-8 h-8 text-purple-600" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Orders */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
                    <div className="space-y-3">
                      {orders.slice(0, 3).map((order) => (
                        <div key={order.id} className="bg-white p-4 rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{order.product_name}</h4>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                              {getStatusIcon(order.status)}
                              <span className="ml-1 capitalize">{order.status.replace('_', ' ')}</span>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>To {order.buyer_country}</span>
                            <span>{order.value.toLocaleString()} {order.currency}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button className="bg-white p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-left">
                        <QrCode className="w-6 h-6 text-emerald-600 mb-2" />
                        <p className="font-medium text-gray-900 text-sm">Scan QR Code</p>
                      </button>
                      
                      <button className="bg-white p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-left">
                        <Camera className="w-6 h-6 text-blue-600 mb-2" />
                        <p className="font-medium text-gray-900 text-sm">Capture Document</p>
                      </button>
                      
                      <button className="bg-white p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-left">
                        <MapPin className="w-6 h-6 text-purple-600 mb-2" />
                        <p className="font-medium text-gray-900 text-sm">Track Shipment</p>
                      </button>
                      
                      <button className="bg-white p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-left">
                        <MessageSquare className="w-6 h-6 text-orange-600 mb-2" />
                        <p className="font-medium text-gray-900 text-sm">Contact Buyer</p>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedView === 'orders' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Order Management</h2>
                  <div className="flex space-x-3">
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <Search className="w-4 h-4 text-gray-600" />
                    </button>
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <Filter className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{order.product_name}</h3>
                          <p className="text-gray-600">To {order.buyer_country}</p>
                        </div>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="ml-2 capitalize">{order.status.replace('_', ' ')}</span>
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <CreditCard className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{order.value.toLocaleString()} {order.currency}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{new Date(order.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Truck className="w-4 h-4 text-gray-500" />
                          <span className="text-sm text-gray-600">Track shipment</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-3">
                        <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm">
                          View Details
                        </button>
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                          Contact Buyer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedView === 'notifications' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
                  <button className="text-emerald-600 text-sm font-medium hover:text-emerald-700">
                    Mark all as read
                  </button>
                </div>

                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 rounded-lg border transition-colors ${
                        notification.is_read
                          ? 'bg-white border-gray-200'
                          : 'bg-blue-50 border-blue-200'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${notification.is_read ? 'bg-gray-300' : 'bg-blue-500'}`}></div>
                        <div className="flex-1">
                          <p className={`text-sm ${notification.is_read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(notification.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedView === 'tools' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Mobile Tools</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {mobileFeatures.map((feature, index) => (
                    <div key={index} className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-all cursor-pointer">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${
                        feature.color === 'emerald' ? 'from-emerald-100 to-emerald-200' :
                        feature.color === 'blue' ? 'from-blue-100 to-blue-200' :
                        feature.color === 'purple' ? 'from-purple-100 to-purple-200' :
                        'from-orange-100 to-orange-200'
                      } flex items-center justify-center mb-4`}>
                        <feature.icon className={`w-6 h-6 ${
                          feature.color === 'emerald' ? 'text-emerald-600' :
                          feature.color === 'blue' ? 'text-blue-600' :
                          feature.color === 'purple' ? 'text-purple-600' :
                          'text-orange-600'
                        }`} />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                      <p className="text-gray-600 mb-4">{feature.description}</p>
                      <button className={`px-4 py-2 rounded-lg text-white text-sm font-medium transition-colors ${
                        feature.color === 'emerald' ? 'bg-emerald-500 hover:bg-emerald-600' :
                        feature.color === 'blue' ? 'bg-blue-500 hover:bg-blue-600' :
                        feature.color === 'purple' ? 'bg-purple-500 hover:bg-purple-600' :
                        'bg-orange-500 hover:bg-orange-600'
                      }`}>
                        Use Tool
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-gradient-to-br from-emerald-100 to-blue-100 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Mobile App Coming Soon!</h3>
                  <p className="text-gray-700 mb-4">
                    Get the full mobile experience with our upcoming iOS and Android app. 
                    Manage your exports on-the-go with enhanced mobile features.
                  </p>
                  <div className="flex space-x-3">
                    <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium">
                      Download iOS App
                    </button>
                    <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium">
                      Download Android App
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
