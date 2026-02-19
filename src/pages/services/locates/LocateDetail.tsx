import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  MapPin, 
  User, 
  Building, 
  Calendar,
  Phone,
  Mail,
  Clock,
  FileText,
  AlertTriangle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type LocateStatus = 
  | 'submitted' 
  | 'under_review' 
  | 'scheduled' 
  | 'locate_in_progress' 
  | 'locate_complete' 
  | 'report_available';

interface CableLocateRequest {
  id: string;
  request_number: string;
  contact_name: string;
  business_name?: string;
  contact_phone: string;
  contact_email: string;
  nsp_account_number?: string;
  nearest_civic_address: string;
  city: string;
  postal_code: string;
  halifax_water_request: boolean;
  overhead_safe_clearance: boolean;
  locate_required_date: string;
  work_start_date: string;
  site_contact_name: string;
  site_contact_phone: string;
  work_description: string;
  location_map_url?: string;
  location_map_filename?: string;
  is_emergency: boolean;
  status: LocateStatus;
  submitted_at: string;
  updated_at: string;
  notes?: string;
  internal_notes?: string;
}

interface StatusHistoryItem {
  id: string;
  old_status: LocateStatus | null;
  new_status: LocateStatus;
  changed_at: string;
  notes?: string;
}

const getStatusColor = (status: LocateStatus) => {
  switch (status) {
    case 'submitted':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'under_review':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'scheduled':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'locate_in_progress':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'locate_complete':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'report_available':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusLabel = (status: LocateStatus) => {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under Review';
    case 'scheduled':
      return 'Scheduled';
    case 'locate_in_progress':
      return 'In Progress';
    case 'locate_complete':
      return 'Complete';
    case 'report_available':
      return 'Report Available';
    default:
      return status;
  }
};

export default function LocateDetail() {
  const { id } = useParams<{ id: string }>();
  const [locate, setLocate] = useState<CableLocateRequest | null>(null);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadLocateDetail(id);
      loadStatusHistory(id);
    }
  }, [id]);

  const loadLocateDetail = async (locateId: string) => {
    try {
      const { data, error } = await supabase
        .from('cable_locate_requests')
        .select('*')
        .eq('id', locateId)
        .single();

      if (error) throw error;

      setLocate(data);
    } catch (error: any) {
      console.error('Error loading locate detail:', error);
      toast.error('Failed to load locate details', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadStatusHistory = async (locateId: string) => {
    try {
      const { data, error } = await supabase
        .from('cable_locate_status_history')
        .select('*')
        .eq('locate_request_id', locateId)
        .order('changed_at', { ascending: false });

      if (error) throw error;

      setStatusHistory(data || []);
    } catch (error: any) {
      console.error('Error loading status history:', error);
    }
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
          <p className="text-gray-600">Loading locate details...</p>
        </div>
      </div>
    );
  }

  if (!locate) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Locate Request Not Found</h2>
          <p className="text-gray-600 mb-4">The locate request you're looking for doesn't exist or you don't have access to view it.</p>
          <Link to="/services/locates">
            <Button>Back to Locate Requests</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/services/locates">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Locate Requests
          </Button>
        </Link>

        <div className="grid gap-6">
          {/* Header */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <MapPin className="h-7 w-7" />
                    Request {locate.request_number}
                    {locate.is_emergency && (
                      <AlertTriangle className="h-6 w-6 text-red-500" />
                    )}
                  </CardTitle>
                  <CardDescription>
                    Submitted on {formatDate(locate.submitted_at)}
                    {locate.is_emergency && (
                      <Badge variant="destructive" className="ml-2">Emergency</Badge>
                    )}
                  </CardDescription>
                </div>
                <Badge 
                  variant="outline" 
                  className={`${getStatusColor(locate.status)} text-lg px-3 py-1`}
                >
                  {getStatusLabel(locate.status)}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Contact Name</h4>
                    <p className="text-gray-600">{locate.contact_name}</p>
                  </div>
                  {locate.business_name && (
                    <div>
                      <h4 className="font-medium text-gray-900">Business Name</h4>
                      <p className="text-gray-600">{locate.business_name}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        Phone
                      </h4>
                      <p className="text-gray-600">{locate.contact_phone}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        Email
                      </h4>
                      <p className="text-gray-600">{locate.contact_email}</p>
                    </div>
                  </div>
                  {locate.nsp_account_number && (
                    <div>
                      <h4 className="font-medium text-gray-900">NSP Account Number</h4>
                      <p className="text-gray-600">{locate.nsp_account_number}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Location Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Location Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Address</h4>
                    <p className="text-gray-600">
                      {locate.nearest_civic_address}<br />
                      {locate.city}, {locate.postal_code}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Service Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Service Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Halifax Water Request</h4>
                      <Badge variant={locate.halifax_water_request ? "default" : "secondary"}>
                        {locate.halifax_water_request ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Overhead Safe Clearance</h4>
                      <Badge variant={locate.overhead_safe_clearance ? "default" : "secondary"}>
                        {locate.overhead_safe_clearance ? "Yes" : "No"}
                      </Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Locate Required Date
                      </h4>
                      <p className="text-gray-600">{formatDate(locate.locate_required_date)}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Work Start Date
                      </h4>
                      <p className="text-gray-600">{formatDate(locate.work_start_date)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Site Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Site Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900">Site Contact Name</h4>
                      <p className="text-gray-600">{locate.site_contact_name}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Site Contact Phone</h4>
                      <p className="text-gray-600">{locate.site_contact_phone}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Work Description</h4>
                    <p className="text-gray-600 whitespace-pre-wrap">{locate.work_description}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Location Map */}
              {locate.location_map_url && (
                <Card>
                  <CardHeader>
                    <CardTitle>Location Map</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                      <img 
                        src={locate.location_map_url} 
                        alt="Location map"
                        className="w-full h-auto max-h-96 object-contain"
                      />
                    </div>
                    {locate.location_map_filename && (
                      <p className="text-sm text-gray-600 mt-2">
                        Filename: {locate.location_map_filename}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Notes */}
              {locate.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle>Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 whitespace-pre-wrap">{locate.notes}</p>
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
                  {locate.status === 'report_available' && (
                    <Button className="w-full justify-start">
                      <FileText className="h-4 w-4 mr-2" />
                      Download Report
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}