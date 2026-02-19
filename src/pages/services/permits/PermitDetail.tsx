import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  FileText, 
  User, 
  Building, 
  Zap,
  Calendar,
  DollarSign,
  MapPin,
  Phone,
  Mail,
  Clock,
  AlertTriangle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { checkCertificateExpiration } from "@/lib/validations/permit";

type PermitStatus = 
  | 'submitted' 
  | 'under_review' 
  | 'approved' 
  | 'inspection_scheduled' 
  | 'inspection_complete' 
  | 'permit_closed';

interface PermitRequest {
  id: string;
  permit_number: string;
  customer_first_name: string;
  customer_last_name: string;
  lot_civic_number: string;
  street_name: string;
  city_town: string;
  site_direction?: string;
  company_name: string;
  electrician_name: string;
  certificate_number: string;
  certificate_expiration_date: string;
  contractor_email: string;
  contractor_phone: string;
  contractor_permit_number?: string;
  service_type: 'existing' | 'new';
  amps: number;
  volts: number;
  classification: 'residential' | 'commercial';
  electrical_products: string[];
  inspection_type: string;
  construction_type: string;
  estimated_installed_value: number;
  requested_inspection_date: string;
  status: PermitStatus;
  submitted_at: string;
  updated_at: string;
  reviewed_at?: string;
  approved_at?: string;
  inspection_scheduled_at?: string;
  inspection_completed_at?: string;
  permit_closed_at?: string;
  notes?: string;
  internal_notes?: string;
}

interface StatusHistoryItem {
  id: string;
  old_status: PermitStatus | null;
  new_status: PermitStatus;
  changed_at: string;
  notes?: string;
}

const getStatusColor = (status: PermitStatus) => {
  switch (status) {
    case 'submitted':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'approved':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'inspection_scheduled':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'inspection_complete':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'permit_closed':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusLabel = (status: PermitStatus) => {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under Review';
    case 'approved':
      return 'Approved';
    case 'inspection_scheduled':
      return 'Inspection Scheduled';
    case 'inspection_complete':
      return 'Inspection Complete';
    case 'permit_closed':
      return 'Closed';
    default:
      return status;
  }
};

export default function PermitDetail() {
  const { id } = useParams<{ id: string }>();
  const [permit, setPermit] = useState<PermitRequest | null>(null);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPermitDetail(id);
      loadStatusHistory(id);
    }
  }, [id]);

  const loadPermitDetail = async (permitId: string) => {
    try {
      const { data, error } = await supabase
        .from('permit_requests')
        .select('*')
        .eq('id', permitId)
        .single();

      if (error) throw error;

      setPermit(data);
    } catch (error: any) {
      console.error('Error loading permit detail:', error);
      toast.error('Failed to load permit details', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadStatusHistory = async (permitId: string) => {
    try {
      const { data, error } = await supabase
        .from('permit_status_history')
        .select('*')
        .eq('permit_request_id', permitId)
        .order('changed_at', { ascending: false });

      if (error) throw error;

      setStatusHistory(data || []);
    } catch (error: any) {
      console.error('Error loading status history:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading permit details...</p>
        </div>
      </div>
    );
  }

  if (!permit) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Permit Not Found</h2>
          <p className="text-gray-600 mb-4">The permit you're looking for doesn't exist or you don't have access to view it.</p>
          <Link to="/services/permits">
            <Button>Back to Permits</Button>
          </Link>
        </div>
      </div>
    );
  }

  const certificateExpiration = checkCertificateExpiration(permit.certificate_expiration_date);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/services/permits">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Permits
          </Button>
        </Link>

        <div className="grid gap-6">
          {/* Header */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <FileText className="h-7 w-7" />
                    Permit {permit.permit_number}
                  </CardTitle>
                  <CardDescription>
                    Submitted on {formatDate(permit.submitted_at)}
                  </CardDescription>
                </div>
                <Badge 
                  variant="outline" 
                  className={`${getStatusColor(permit.status)} text-lg px-3 py-1`}
                >
                  {getStatusLabel(permit.status)}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Site Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Site Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Customer</h4>
                    <p className="text-gray-600">
                      {permit.customer_first_name} {permit.customer_last_name}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Property Address</h4>
                    <p className="text-gray-600">
                      {permit.lot_civic_number} {permit.street_name}<br />
                      {permit.city_town}
                    </p>
                  </div>
                  {permit.site_direction && (
                    <div>
                      <h4 className="font-medium text-gray-900">Site Directions</h4>
                      <p className="text-gray-600">{permit.site_direction}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Contractor Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Contractor Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Company</h4>
                    <p className="text-gray-600">{permit.company_name}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Electrician</h4>
                    <p className="text-gray-600">{permit.electrician_name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Certificate Number</h4>
                      <p className="text-gray-600">{permit.certificate_number}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Certificate Expires</h4>
                      <div className="flex items-center gap-2">
                        <p className="text-gray-600">{formatDate(permit.certificate_expiration_date)}</p>
                        {certificateExpiration.isExpired && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Expired
                          </Badge>
                        )}
                        {certificateExpiration.isExpiringSoon && !certificateExpiration.isExpired && (
                          <Badge variant="outline" className="text-xs border-orange-200 text-orange-800 bg-orange-50">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Expiring Soon
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        Email
                      </h4>
                      <p className="text-gray-600">{permit.contractor_email}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        Phone
                      </h4>
                      <p className="text-gray-600">{permit.contractor_phone}</p>
                    </div>
                  </div>
                  {permit.contractor_permit_number && (
                    <div>
                      <h4 className="font-medium text-gray-900">Contractor Permit Number</h4>
                      <p className="text-gray-600">{permit.contractor_permit_number}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Inspection Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Inspection Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Service Type</h4>
                      <p className="text-gray-600 capitalize">{permit.service_type}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Amps</h4>
                      <p className="text-gray-600">{permit.amps}A</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Volts</h4>
                      <p className="text-gray-600">{permit.volts}V</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Classification</h4>
                    <p className="text-gray-600 capitalize">{permit.classification}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Electrical Products</h4>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {permit.electrical_products.map((product) => (
                        <Badge key={product} variant="secondary" className="text-xs">
                          {product}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Inspection Type</h4>
                      <p className="text-gray-600">{permit.inspection_type}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Construction Type</h4>
                      <p className="text-gray-600">{permit.construction_type}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        Estimated Value
                      </h4>
                      <p className="text-gray-600">{formatCurrency(permit.estimated_installed_value)}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Requested Date
                      </h4>
                      <p className="text-gray-600">{formatDate(permit.requested_inspection_date)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notes */}
              {permit.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle>Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 whitespace-pre-wrap">{permit.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Status Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Status History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {statusHistory.length > 0 ? (
                      statusHistory.map((item, index) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className={`w-3 h-3 rounded-full ${
                              index === 0 ? 'bg-blue-600' : 'bg-gray-300'
                            }`} />
                            {index < statusHistory.length - 1 && (
                              <div className="w-px h-6 bg-gray-200" />
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center gap-2">
                              <Badge 
                                variant="outline" 
                                className={getStatusColor(item.new_status)}
                                size="sm"
                              >
                                {getStatusLabel(item.new_status)}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {formatDateTime(item.changed_at)}
                            </p>
                            {item.notes && (
                              <p className="text-sm text-gray-700 mt-1">{item.notes}</p>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-600">No status history available</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="h-4 w-4 mr-2" />
                    Email Details
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}