import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { 
  FileText, 
  Ship, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Plus,
  Download,
  Upload,
  Truck,
  Plane,
  Anchor
} from "lucide-react";
import Header from "@/react-app/components/Header";

interface ExportDocument {
  id: number;
  document_type: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface Shipment {
  id: number;
  destination_country: string;
  shipping_method: string;
  status: string;
  tracking_number?: string;
  estimated_delivery_date?: string;
}

const documentTypes = [
  { type: 'commercial_invoice', name: 'Commercial Invoice', description: 'Details of goods and payment terms' },
  { type: 'packing_list', name: 'Packing List', description: 'Detailed inventory of shipped items' },
  { type: 'certificate_origin', name: 'Certificate of Origin', description: 'Certifies where goods were manufactured' },
  { type: 'shipping_manifest', name: 'Shipping Manifest', description: 'List of cargo on board the vessel' },
  { type: 'export_license', name: 'Export License', description: 'Government authorization for export' },
  { type: 'insurance_certificate', name: 'Insurance Certificate', description: 'Coverage for goods in transit' }
];

const shippingMethods = [
  { method: 'air', name: 'Air Freight', icon: Plane, description: 'Fast delivery, higher cost' },
  { method: 'sea', name: 'Sea Freight', icon: Anchor, description: 'Economical for large volumes' },
  { method: 'land', name: 'Land Transport', icon: Truck, description: 'Regional deliveries' }
];

export default function ExportAssistant() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<ExportDocument[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'documents' | 'shipments' | 'create'>('documents');
  const [, setSelectedDocumentType] = useState('');

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchData();
    }
  }, [user, isPending, navigate]);

  const fetchData = async () => {
    try {
      const [docsResponse, shipmentsResponse] = await Promise.all([
        fetch("/api/export-documents"),
        fetch("/api/shipments")
      ]);

      if (docsResponse.ok) {
        const docsData = await docsResponse.json();
        setDocuments(docsData);
      }

      if (shipmentsResponse.ok) {
        const shipmentsData = await shipmentsResponse.json();
        setShipments(shipmentsData);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': case 'delivered': return 'text-green-700 bg-green-100';
      case 'in_transit': case 'submitted': return 'text-blue-700 bg-blue-100';
      case 'draft': case 'preparing': return 'text-gray-700 bg-gray-100';
      default: return 'text-yellow-700 bg-yellow-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'in_transit': case 'submitted': return <Clock className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Export Assistant</h1>
          <p className="text-gray-600">AI-powered help for customs, shipping documents, and trade management</p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {[
                { key: 'documents', label: 'Documents', icon: FileText },
                { key: 'shipments', label: 'Shipments', icon: Ship },
                { key: 'create', label: 'Create New', icon: Plus }
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setSelectedTab(key as any)}
                  className={`${
                    selectedTab === key
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {selectedTab === 'documents' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Export Documents</h2>
                  <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all">
                    <Plus className="w-4 h-4 mr-2" />
                    New Document
                  </button>
                </div>

                {documents.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No documents yet</h3>
                    <p className="text-gray-500 mb-6">Create your first export document to get started</p>
                    <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Document
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {documents.map((doc) => (
                      <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                              <FileText className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">
                                {documentTypes.find(t => t.type === doc.document_type)?.name || doc.document_type}
                              </h3>
                              <p className="text-sm text-gray-500">
                                Created {new Date(doc.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                              {getStatusIcon(doc.status)}
                              <span className="ml-1 capitalize">{doc.status}</span>
                            </span>
                            <div className="flex space-x-2">
                              <button className="text-emerald-600 hover:text-emerald-700">
                                <Download className="w-4 h-4" />
                              </button>
                              <button className="text-blue-600 hover:text-blue-700">
                                <Upload className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedTab === 'shipments' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Shipment Tracking</h2>
                  <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all">
                    <Plus className="w-4 h-4 mr-2" />
                    New Shipment
                  </button>
                </div>

                {shipments.length === 0 ? (
                  <div className="text-center py-12">
                    <Ship className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No shipments tracked</h3>
                    <p className="text-gray-500 mb-6">Start tracking your first international shipment</p>
                    <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all">
                      <Plus className="w-4 h-4 mr-2" />
                      Track Shipment
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {shipments.map((shipment) => (
                      <div key={shipment.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              {(() => {
                                const method = shippingMethods.find(m => m.method === shipment.shipping_method);
                                if (method?.icon) {
                                  const IconComponent = method.icon;
                                  return <IconComponent className="w-5 h-5 text-blue-600" />;
                                }
                                return <Ship className="w-5 h-5 text-blue-600" />;
                              })()}
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">
                                To {shipment.destination_country}
                              </h3>
                              <p className="text-sm text-gray-500">
                                {shipment.tracking_number && `Tracking: ${shipment.tracking_number}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(shipment.status)}`}>
                              {getStatusIcon(shipment.status)}
                              <span className="ml-1 capitalize">{shipment.status.replace('_', ' ')}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedTab === 'create' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Create Export Documents</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {documentTypes.map((docType) => (
                    <div 
                      key={docType.type}
                      className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 cursor-pointer transition-all hover:shadow-md"
                      onClick={() => setSelectedDocumentType(docType.type)}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900 mb-2">{docType.name}</h3>
                          <p className="text-sm text-gray-600 mb-3">{docType.description}</p>
                          <button className="text-emerald-600 text-sm font-medium hover:text-emerald-700">
                            Create Document →
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping Methods</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {shippingMethods.map((method) => (
                      <div key={method.method} className="border border-gray-200 rounded-lg p-6 text-center hover:bg-gray-50 cursor-pointer transition-all">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                          <method.icon className="w-6 h-6 text-blue-600" />
                        </div>
                        <h4 className="font-medium text-gray-900 mb-2">{method.name}</h4>
                        <p className="text-sm text-gray-600">{method.description}</p>
                      </div>
                    ))}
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
