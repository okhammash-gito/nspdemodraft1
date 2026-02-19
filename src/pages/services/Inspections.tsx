import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  ArrowRight, 
  Calendar as CalendarIcon, 
  Clock,
  CheckCircle,
  FileText,
  MapPin,
  Phone,
  User,
  AlertTriangle,
  Info
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  inspectionBookingSchema,
  INSPECTION_TYPES,
  formatTimeSlot,
  formatTime,
  getNextAvailableDate,
  validatePermitNumber,
  getPreparationNotes,
  type InspectionBookingData,
  type TimeSlot
} from "@/lib/validations/inspections";

const BOOKING_STEPS = [
  { id: 1, title: "Inspection Type", description: "Select type of inspection" },
  { id: 2, title: "Permit Number", description: "Enter permit information" },
  { id: 3, title: "Select Date", description: "Choose inspection date" },
  { id: 4, title: "Select Time", description: "Choose time slot" },
  { id: 5, title: "Contact Info", description: "Enter contact details" },
  { id: 6, title: "Confirm", description: "Review and confirm booking" }
];

export default function Inspections() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [permitValidation, setPermitValidation] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    trigger
  } = useForm<InspectionBookingData>({
    resolver: zodResolver(inspectionBookingSchema),
    mode: "onChange"
  });

  const watchedValues = watch();

  useEffect(() => {
    loadAvailableDates();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      loadTimeSlots(selectedDate);
    }
  }, [selectedDate]);

  const loadAvailableDates = async () => {
    try {
      const { data, error } = await supabase
        .from('inspection_time_slots')
        .select('date')
        .eq('is_available', true)
        .gt('date', new Date().toISOString().split('T')[0])
        .order('date');

      if (error) throw error;

      const uniqueDates = [...new Set(data.map(slot => slot.date))];
      setAvailableDates(uniqueDates);
    } catch (error: any) {
      console.error('Error loading available dates:', error);
      toast.error('Failed to load available dates');
    }
  };

  const loadTimeSlots = async (date: string) => {
    try {
      const { data, error } = await supabase
        .from('inspection_time_slots')
        .select('*')
        .eq('date', date)
        .eq('is_available', true)
        .order('start_time');

      if (error) throw error;

      setTimeSlots(data || []);
    } catch (error: any) {
      console.error('Error loading time slots:', error);
      toast.error('Failed to load time slots');
    }
  };

  const validatePermit = async (permitNumber: string) => {
    if (!permitNumber) {
      setPermitValidation(null);
      return;
    }

    const result = await validatePermitNumber(permitNumber, supabase);
    setPermitValidation(result);
  };

  const nextStep = async () => {
    let isValid = false;
    
    switch (currentStep) {
      case 1:
        isValid = await trigger(['inspection_type']);
        break;
      case 2:
        isValid = await trigger(['permit_number']);
        if (isValid && watchedValues.permit_number) {
          await validatePermit(watchedValues.permit_number);
        }
        break;
      case 3:
        isValid = selectedDate !== '';
        setValue('scheduled_date', selectedDate);
        break;
      case 4:
        isValid = selectedTimeSlot !== null;
        if (selectedTimeSlot) {
          setValue('time_slot_id', selectedTimeSlot.id);
        }
        break;
      case 5:
        isValid = await trigger([
          'contact_name',
          'contact_phone',
          'contact_email',
          'inspection_address',
          'inspection_city'
        ]);
        break;
    }

    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, 6));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: InspectionBookingData) => {
    if (!selectedTimeSlot) return;
    
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const bookingData = {
        ...data,
        scheduled_start_time: selectedTimeSlot.start_time,
        scheduled_end_time: selectedTimeSlot.end_time,
        booked_by: user.id
      };

      const { data: booking, error } = await supabase
        .from('inspection_bookings')
        .insert(bookingData)
        .select()
        .single();

      if (error) throw error;

      toast.success("Inspection scheduled successfully!", {
        description: `Booking reference: ${booking.booking_reference}`
      });

      navigate("/services/inspections/dashboard");
    } catch (error: any) {
      console.error("Error scheduling inspection:", error);
      toast.error("Failed to schedule inspection", {
        description: error.message
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-8 overflow-x-auto">
      {BOOKING_STEPS.map((step, index) => (
        <div key={step.id} className="flex items-center min-w-0">
          <div className={`
            flex items-center justify-center w-10 h-10 rounded-full border-2 flex-shrink-0
            ${currentStep >= step.id 
              ? 'bg-blue-600 border-blue-600 text-white' 
              : 'border-gray-300 text-gray-500'
            }
          `}>
            {currentStep > step.id ? (
              <CheckCircle className="w-6 h-6" />
            ) : (
              <span className="text-sm font-medium">{step.id}</span>
            )}
          </div>
          <div className="ml-3 min-w-0">
            <p className={`text-sm font-medium truncate ${
              currentStep >= step.id ? 'text-blue-600' : 'text-gray-500'
            }`}>
              {step.title}
            </p>
            <p className="text-xs text-gray-500 truncate">{step.description}</p>
          </div>
          {index < BOOKING_STEPS.length - 1 && (
            <ArrowRight className="w-5 h-5 text-gray-400 mx-4 flex-shrink-0" />
          )}
        </div>
      ))}
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Select Inspection Type</h3>
              <RadioGroup
                value={watchedValues.inspection_type || ''}
                onValueChange={(value) => setValue('inspection_type', value as 'rough_in' | 'final')}
              >
                {INSPECTION_TYPES.map((type) => (
                  <div key={type.value} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value={type.value} id={type.value} className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor={type.value} className="text-base font-medium cursor-pointer">
                          {type.label}
                        </Label>
                        <p className="text-sm text-gray-600 mt-1">
                          {type.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </RadioGroup>
              {errors.inspection_type && (
                <p className="text-sm text-red-600">{errors.inspection_type.message}</p>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Enter Permit Number</h3>
              <div className="space-y-2">
                <Label htmlFor="permit_number">Permit Number</Label>
                <Input
                  id="permit_number"
                  {...register("permit_number")}
                  placeholder="e.g., WP2024001"
                  onChange={(e) => {
                    const value = e.target.value.toUpperCase();
                    setValue('permit_number', value);
                    validatePermit(value);
                  }}
                />
                {errors.permit_number && (
                  <p className="text-sm text-red-600">{errors.permit_number.message}</p>
                )}
                
                {permitValidation && (
                  <Alert variant={permitValidation.isValid ? "default" : "destructive"}>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      {permitValidation.message}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  If you don't have a permit number or can't find it, you can proceed with booking. 
                  The inspector will help verify permit information on-site.
                </AlertDescription>
              </Alert>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Select Inspection Date</h3>
              <Alert>
                <CalendarIcon className="h-4 w-4" />
                <AlertDescription>
                  Inspections available Monday-Friday, 7:00 AM – 6:00 PM. 
                  Highlighted dates show availability.
                </AlertDescription>
              </Alert>
              
              <div className="grid gap-3">
                {availableDates.slice(0, 14).map((date) => {
                  const dateObj = new Date(date);
                  const isSelected = selectedDate === date;
                  const dayName = dateObj.toLocaleDateString('en-CA', { weekday: 'long' });
                  const formattedDate = dateObj.toLocaleDateString('en-CA', { 
                    month: 'long', 
                    day: 'numeric',
                    year: 'numeric'
                  });
                  
                  return (
                    <Button
                      key={date}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      className="h-auto p-4 justify-start"
                      onClick={() => setSelectedDate(date)}
                    >
                      <CalendarIcon className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">{dayName}</div>
                        <div className="text-sm opacity-80">{formattedDate}</div>
                      </div>
                    </Button>
                  );
                })}
              </div>
              
              {availableDates.length === 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    No inspection dates are currently available. Please try again later or call 1-800-464-1520.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Select Time Slot</h3>
              {selectedDate && (
                <p className="text-sm text-gray-600">
                  Available time slots for {new Date(selectedDate).toLocaleDateString('en-CA', { 
                    weekday: 'long',
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              )}
              
              <div className="grid gap-3">
                {timeSlots.map((slot) => {
                  const isSelected = selectedTimeSlot?.id === slot.id;
                  
                  return (
                    <Button
                      key={slot.id}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      className="h-auto p-4 justify-start"
                      onClick={() => setSelectedTimeSlot(slot)}
                    >
                      <Clock className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">
                          {formatTimeSlot(slot.start_time, slot.end_time)}
                        </div>
                        <div className="text-sm opacity-80">
                          2-hour inspection window
                        </div>
                      </div>
                    </Button>
                  );
                })}
              </div>
              
              {timeSlots.length === 0 && selectedDate && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    No time slots available for the selected date. Please choose a different date.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Contact & Site Information</h3>
              
              {/* Contact Information */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Contact Information
                </h4>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact_name">Contact Name *</Label>
                    <Input
                      id="contact_name"
                      {...register("contact_name")}
                      placeholder="John Smith"
                    />
                    {errors.contact_name && (
                      <p className="text-sm text-red-600">{errors.contact_name.message}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contact_phone">Phone Number *</Label>
                      <Input
                        id="contact_phone"
                        {...register("contact_phone")}
                        placeholder="902-555-0123"
                      />
                      {errors.contact_phone && (
                        <p className="text-sm text-red-600">{errors.contact_phone.message}</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="contact_email">Email *</Label>
                      <Input
                        id="contact_email"
                        type="email"
                        {...register("contact_email")}
                        placeholder="john@example.com"
                      />
                      {errors.contact_email && (
                        <p className="text-sm text-red-600">{errors.contact_email.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Site Information */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Site Information
                </h4>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="inspection_address">Inspection Address *</Label>
                    <Input
                      id="inspection_address"
                      {...register("inspection_address")}
                      placeholder="123 Main Street"
                    />
                    {errors.inspection_address && (
                      <p className="text-sm text-red-600">{errors.inspection_address.message}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="inspection_city">City *</Label>
                      <Input
                        id="inspection_city"
                        {...register("inspection_city")}
                        placeholder="Halifax"
                      />
                      {errors.inspection_city && (
                        <p className="text-sm text-red-600">{errors.inspection_city.message}</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="inspection_postal_code">Postal Code</Label>
                      <Input
                        id="inspection_postal_code"
                        {...register("inspection_postal_code")}
                        placeholder="B3H 2Y8"
                      />
                      {errors.inspection_postal_code && (
                        <p className="text-sm text-red-600">{errors.inspection_postal_code.message}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="site_contact_name">Site Contact Name</Label>
                      <Input
                        id="site_contact_name"
                        {...register("site_contact_name")}
                        placeholder="On-site contact person"
                      />
                      {errors.site_contact_name && (
                        <p className="text-sm text-red-600">{errors.site_contact_name.message}</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="site_contact_phone">Site Contact Phone</Label>
                      <Input
                        id="site_contact_phone"
                        {...register("site_contact_phone")}
                        placeholder="902-555-0123"
                      />
                      {errors.site_contact_phone && (
                        <p className="text-sm text-red-600">{errors.site_contact_phone.message}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="special_instructions">Special Instructions</Label>
                    <Textarea
                      id="special_instructions"
                      {...register("special_instructions")}
                      placeholder="Access instructions, parking notes, or special requirements..."
                      rows={3}
                    />
                    {errors.special_instructions && (
                      <p className="text-sm text-red-600">{errors.special_instructions.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Confirm Booking Details</h3>
              
              <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Inspection Type</h4>
                    <p className="mt-1">
                      {INSPECTION_TYPES.find(t => t.value === watchedValues.inspection_type)?.label}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Permit Number</h4>
                    <p className="mt-1">{watchedValues.permit_number || 'Not specified'}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Date & Time</h4>
                    <p className="mt-1">
                      {selectedDate && new Date(selectedDate).toLocaleDateString('en-CA', { 
                        weekday: 'long',
                        month: 'long', 
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedTimeSlot && formatTimeSlot(selectedTimeSlot.start_time, selectedTimeSlot.end_time)}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Contact</h4>
                    <p className="mt-1">{watchedValues.contact_name}</p>
                    <p className="text-sm text-gray-600">{watchedValues.contact_phone}</p>
                  </div>
                  
                  <div className="col-span-2">
                    <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Inspection Address</h4>
                    <p className="mt-1">
                      {watchedValues.inspection_address}, {watchedValues.inspection_city}
                      {watchedValues.inspection_postal_code && `, ${watchedValues.inspection_postal_code}`}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Preparation Notes */}
              {watchedValues.inspection_type && (
                <div className="border rounded-lg p-4">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    What to Prepare
                  </h4>
                  <ul className="space-y-2">
                    {getPreparationNotes(watchedValues.inspection_type).map((note, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/dashboard">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              Schedule Electrical Inspection
            </CardTitle>
            <CardDescription>
              Book your electrical inspection online - Step {currentStep} of {BOOKING_STEPS.length}
            </CardDescription>
            <Alert>
              <Phone className="h-4 w-4" />
              <AlertDescription>
                Need help? Call 1-800-464-1520. Inspections available Mon-Fri, 7:00 AM – 6:00 PM. 24-hour cancellation required.
              </AlertDescription>
            </Alert>
          </CardHeader>
          <CardContent>
            {renderStepIndicator()}
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="bg-white p-6 rounded-lg border min-h-[400px]">
                {renderStepContent()}
              </div>

              <div className="flex justify-between pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                {currentStep < 6 ? (
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Scheduling..." : "Confirm Booking"}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}