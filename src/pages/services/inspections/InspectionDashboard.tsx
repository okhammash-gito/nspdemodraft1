import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  ArrowLeft, 
  Plus, 
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Phone,
  Eye,
  RefreshCcw,
  AlertTriangle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  formatTimeSlot, 
  isWithin24Hours,
  INSPECTION_TYPES 
} from "@/lib/validations/inspections";

type InspectionStatus = 
  | 'scheduled' 
  | 'in_progress' 
  | 'completed_pass' 
  | 'completed_fail' 
  | 'completed_incomplete' 
  | 'cancelled' 
  | 'no_show';

interface InspectionBooking {
  id: string;
  booking_reference: string;
  permit_number?: string;
  inspection_type: 'rough_in' | 'final';
  inspection_address: string;
  inspection_city: string;
  inspection_postal_code?: string;
  scheduled_date: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  site_contact_name?: string;
  site_contact_phone?: string;
  status: InspectionStatus;
  inspector_notes?: string;
  deficiencies?: string[];
  reinspection_required: boolean;
  original_booking_id?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  cancellation_fee_applied: boolean;
  booked_at: string;
  updated_at: string;
  special_instructions?: string;
}

const getStatusColor = (status: InspectionStatus) => {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'in_progress':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'completed_pass':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'completed_fail':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'completed_incomplete':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'cancelled':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'no_show':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusLabel = (status: InspectionStatus) => {
  switch (status) {
    case 'scheduled':
      return 'Scheduled';
    case 'in_progress':
      return 'In Progress';
    case 'completed_pass':
      return 'Pass';
    case 'completed_fail':
      return 'Fail';
    case 'completed_incomplete':
      return 'Incomplete';
    case 'cancelled':
      return 'Cancelled';
    case 'no_show':
      return 'No Show';
    default:
      return status;
  }
};

const getStatusIcon = (status: InspectionStatus) => {
  switch (status) {
    case 'scheduled':
      return <Calendar className="h-4 w-4" />;
    case 'in_progress':
      return <Clock className="h-4 w-4" />;
    case 'completed_pass':
      return <CheckCircle className="h-4 w-4" />;
    case 'completed_fail':
      return <XCircle className="h-4 w-4" />;
    case 'completed_incomplete':
      return <AlertCircle className="h-4 w-4" />;
    case 'cancelled':
      return <XCircle className="h-4 w-4" />;
    case 'no_show':
      return <AlertTriangle className="h-4 w-4" />;
    default:
      return <Calendar className="h-4 w-4" />;
  }
};

export default function InspectionDashboard() {
  const [upcomingInspections, setUpcomingInspections] = useState<InspectionBooking[]>([]);
  const [pastInspections, setPastInspections] = useState<InspectionBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    loadInspections();
  }, []);

  const loadInspections = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('inspection_bookings')
        .select('*')
        .eq('booked_by', user.id)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;

      const now = new Date();
      const upcoming = data.filter(booking => 
        booking.status === 'scheduled' && new Date(`${booking.scheduled_date}T${booking.scheduled_start_time}`) > now
      );
      const past = data.filter(booking => 
        booking.status !== 'scheduled' || new Date(`${booking.scheduled_date}T${booking.scheduled_start_time}`) <= now
      );

      setUpcomingInspections(upcoming);
      setPastInspections(past);
    } catch (error: any) {
      console.error('Error loading inspections:', error);
      toast.error('Failed to load inspections');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelInspection = async (booking: InspectionBooking) => {
    const within24Hours = isWithin24Hours(booking.scheduled_date, booking.scheduled_start_time);
    
    if (within24Hours) {
      const confirmed = window.confirm(
        "Warning: Cancelling within 24 hours of your scheduled inspection may incur a cancellation fee. Do you want to continue?"
      );
      if (!confirmed) return;
    }

    setCancelling(booking.id);
    try {
      const { error } = await supabase
        .from('inspection_bookings')
        .update({
          status: 'cancelled',
          cancellation_reason: 'Cancelled by customer',
          cancellation_fee_applied: within24Hours
        })
        .eq('id', booking.id);

      if (error) throw error;

      toast.success("Inspection cancelled successfully", {
        description: within24Hours 
          ? "A cancellation fee may apply due to short notice. You will receive a confirmation email shortly."
          : "You will receive a confirmation email shortly."
      });

      loadInspections();
    } catch (error: any) {
      console.error('Error cancelling inspection:', error);
      toast.error('Failed to cancel inspection');
    } finally {
      setCancelling(null);
    }
  };

  const handleBookReInspection = (originalBooking: InspectionBooking) => {
    // Navigate to booking form with pre-filled data
    const params = new URLSearchParams({
      reinspection: 'true',
      original_booking_id: originalBooking.id,
      inspection_type: originalBooking.inspection_type,
      permit_number: originalBooking.permit_number || '',
      contact_name: originalBooking.contact_name,
      contact_phone: originalBooking.contact_phone,
      contact_email: originalBooking.contact_email,
      inspection_address: originalBooking.inspection_address,
      inspection_city: originalBooking.inspection_city,
      inspection_postal_code: originalBooking.inspection_postal_code || ''
    });
    
    window.location.href = `/services/inspections?${params.toString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString: string, timeString: string) => {
    const date = new Date(`${dateString}T${timeString}`);
    return date.toLocaleString('en-CA', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading inspections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <Link to="/dashboard">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
            </Button>
          </Link>
          <Link to="/services/inspections">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Schedule Inspection
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-6 w-6" />
              Inspection Management
            </CardTitle>
            <CardDescription>
              Manage your electrical inspection bookings
            </CardDescription>
            <Alert>
              <Phone className="h-4 w-4" />
              <AlertDescription>
                <strong>Business Hours:</strong> Inspections available Mon-Fri, 7:00 AM – 6:00 PM. 
                24-hour cancellation required to avoid fees.
              </AlertDescription>
            </Alert>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upcoming" className="space-y-6">
              <TabsList>
                <TabsTrigger value="upcoming">
                  Upcoming Inspections ({upcomingInspections.length})
                </TabsTrigger>
                <TabsTrigger value="past">
                  Past Inspections ({pastInspections.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming">
                {upcomingInspections.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Upcoming Inspections</h3>
                    <p className="text-gray-600 mb-4">You don't have any scheduled inspections.</p>
                    <Link to="/services/inspections">
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Schedule Inspection
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booking Reference</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Date & Time</TableHead>
                          <TableHead>Address</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {upcomingInspections.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell className="font-medium">
                              {booking.booking_reference}
                              {booking.permit_number && (
                                <div className="text-sm text-gray-600">
                                  Permit: {booking.permit_number}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              {INSPECTION_TYPES.find(t => t.value === booking.inspection_type)?.label}
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">
                                  {formatDate(booking.scheduled_date)}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {formatTimeSlot(booking.scheduled_start_time, booking.scheduled_end_time)}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div>{booking.inspection_address}</div>
                                <div className="text-gray-600">
                                  {booking.inspection_city}
                                  {booking.inspection_postal_code && `, ${booking.inspection_postal_code}`}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div className="font-medium">{booking.contact_name}</div>
                                <div className="text-gray-600">{booking.contact_phone}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={getStatusColor(booking.status)}
                              >
                                <span className="flex items-center gap-1">
                                  {getStatusIcon(booking.status)}
                                  {getStatusLabel(booking.status)}
                                </span>
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button size="sm" variant="ghost">
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCancelInspection(booking)}
                                  disabled={cancelling === booking.id}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  {cancelling === booking.id ? (
                                    <>
                                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-600 mr-1" />
                                      Cancelling...
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="h-4 w-4 mr-1" />
                                      Cancel
                                    </>
                                  )}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="past">
                {pastInspections.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Past Inspections</h3>
                    <p className="text-gray-600">You don't have any completed or past inspections.</p>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booking Reference</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Address</TableHead>
                          <TableHead>Result</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pastInspections.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell className="font-medium">
                              {booking.booking_reference}
                              {booking.permit_number && (
                                <div className="text-sm text-gray-600">
                                  Permit: {booking.permit_number}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              {INSPECTION_TYPES.find(t => t.value === booking.inspection_type)?.label}
                            </TableCell>
                            <TableCell>
                              {formatDateTime(booking.scheduled_date, booking.scheduled_start_time)}
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div>{booking.inspection_address}</div>
                                <div className="text-gray-600">
                                  {booking.inspection_city}
                                  {booking.inspection_postal_code && `, ${booking.inspection_postal_code}`}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={getStatusColor(booking.status)}
                              >
                                <span className="flex items-center gap-1">
                                  {getStatusIcon(booking.status)}
                                  {getStatusLabel(booking.status)}
                                </span>
                              </Badge>
                              
                              {/* Show deficiencies for failed inspections */}
                              {booking.status === 'completed_fail' && booking.deficiencies && booking.deficiencies.length > 0 && (
                                <div className="mt-2 p-2 bg-red-50 rounded border border-red-200">
                                  <p className="text-sm font-medium text-red-800 mb-1">Issues Found:</p>
                                  <ul className="text-xs text-red-700 space-y-1">
                                    {booking.deficiencies.slice(0, 2).map((deficiency, index) => (
                                      <li key={index}>• {deficiency}</li>
                                    ))}
                                    {booking.deficiencies.length > 2 && (
                                      <li>• ... and {booking.deficiencies.length - 2} more</li>
                                    )}
                                  </ul>
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button size="sm" variant="ghost">
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                
                                {/* Show re-inspection button for failed inspections */}
                                {booking.status === 'completed_fail' && booking.reinspection_required && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleBookReInspection(booking)}
                                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                  >
                                    <RefreshCcw className="h-4 w-4 mr-1" />
                                    Book Re-Inspection
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}