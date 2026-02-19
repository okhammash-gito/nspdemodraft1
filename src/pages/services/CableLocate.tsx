import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  ArrowLeft, 
  MapPin, 
  AlertTriangle, 
  Upload, 
  X,
  Phone,
  FileText,
  Calendar,
  Users,
  Building
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  cableLocateRequestSchema,
  getMinimumLocateDate,
  formatPhoneNumber,
  formatPostalCode,
  validateMapUpload,
  type CableLocateRequest
} from "@/lib/validations/cableLocate";

export default function CableLocate() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<CableLocateRequest>({
    resolver: zodResolver(cableLocateRequestSchema),
    defaultValues: {
      halifax_water_request: false,
      overhead_safe_clearance: false,
      is_emergency: false
    }
  });

  // Watch emergency field to show warning banner
  const isEmergency = watch("is_emergency");
  const minimumDate = getMinimumLocateDate().toISOString().split('T')[0];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateMapUpload(file);
    if (!validation.valid) {
      toast.error("Upload Error", {
        description: validation.error
      });
      return;
    }

    setUploadedFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setValue("location_map_filename", file.name);
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setUploadPreview(null);
    setValue("location_map_filename", undefined);
    setValue("location_map_url", undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadFileToSupabase = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `cable-locate-maps/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const onSubmit = async (data: CableLocateRequest) => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      let locationMapUrl = undefined;
      
      // Upload map file if provided
      if (uploadedFile) {
        locationMapUrl = await uploadFileToSupabase(uploadedFile);
      }

      const { data: locateData, error } = await supabase
        .from('cable_locate_requests')
        .insert({
          ...data,
          location_map_url: locationMapUrl,
          submitted_by: user.id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success("Cable locate request submitted successfully!", {
        description: `Request number: ${locateData.request_number}`
      });

      navigate("/services/locates");
    } catch (error: any) {
      console.error("Error submitting cable locate request:", error);
      toast.error("Failed to submit locate request", {
        description: error.message
      });
    } finally {
      setIsSubmitting(false);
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
              <MapPin className="h-6 w-6" />
              Underground Cable Locate Request
            </CardTitle>
            <CardDescription>
              Request utility marking before excavation - Must be submitted at least 2 business days before locate required date
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Emergency Request Toggle */}
            <div className="mb-6">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_emergency"
                  checked={isEmergency}
                  onCheckedChange={(checked) => setValue("is_emergency", !!checked)}
                />
                <Label htmlFor="is_emergency" className="text-sm font-medium">
                  Is this an emergency?
                </Label>
              </div>
              
              {isEmergency && (
                <Alert variant="destructive" className="mt-4">
                  <Phone className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-medium">EMERGENCY REQUESTS CANNOT BE SUBMITTED ONLINE</p>
                      <p>For emergency locate requests, please call immediately:</p>
                      <p className="text-lg font-bold">1-877-428-6004</p>
                      <p className="text-sm">Available 24/7 for emergency situations.</p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Contact Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Contact Information
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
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
                  <div className="space-y-2">
                    <Label htmlFor="business_name">Business Name</Label>
                    <Input
                      id="business_name"
                      {...register("business_name")}
                      placeholder="ABC Construction Ltd."
                    />
                    {errors.business_name && (
                      <p className="text-sm text-red-600">{errors.business_name.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact_phone">Phone *</Label>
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
                      placeholder="john@company.ca"
                    />
                    {errors.contact_email && (
                      <p className="text-sm text-red-600">{errors.contact_email.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nsp_account_number">NSP Account Number (Optional)</Label>
                  <Input
                    id="nsp_account_number"
                    {...register("nsp_account_number")}
                    placeholder="NSP123456789"
                  />
                  {errors.nsp_account_number && (
                    <p className="text-sm text-red-600">{errors.nsp_account_number.message}</p>
                  )}
                </div>
              </div>

              {/* Location Details */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Location Details
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="nearest_civic_address">Nearest Civic Address *</Label>
                  <Input
                    id="nearest_civic_address"
                    {...register("nearest_civic_address")}
                    placeholder="1234 Main Street"
                  />
                  {errors.nearest_civic_address && (
                    <p className="text-sm text-red-600">{errors.nearest_civic_address.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      {...register("city")}
                      placeholder="Halifax"
                    />
                    {errors.city && (
                      <p className="text-sm text-red-600">{errors.city.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postal_code">Postal Code *</Label>
                    <Input
                      id="postal_code"
                      {...register("postal_code")}
                      placeholder="B3H 2Y8"
                      onChange={(e) => {
                        const formatted = formatPostalCode(e.target.value);
                        e.target.value = formatted;
                      }}
                    />
                    {errors.postal_code && (
                      <p className="text-sm text-red-600">{errors.postal_code.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Service Requirements */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Service Requirements
                </h3>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label className="text-base">Halifax Water Request *</Label>
                    <RadioGroup
                      value={watch("halifax_water_request")?.toString() || "false"}
                      onValueChange={(value) => setValue("halifax_water_request", value === "true")}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="true" id="halifax_water_yes" />
                        <Label htmlFor="halifax_water_yes">Yes</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="false" id="halifax_water_no" />
                        <Label htmlFor="halifax_water_no">No</Label>
                      </div>
                    </RadioGroup>
                    {errors.halifax_water_request && (
                      <p className="text-sm text-red-600">{errors.halifax_water_request.message}</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <Label className="text-base">Overhead Safe Clearance *</Label>
                    <RadioGroup
                      value={watch("overhead_safe_clearance")?.toString() || "false"}
                      onValueChange={(value) => setValue("overhead_safe_clearance", value === "true")}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="true" id="clearance_yes" />
                        <Label htmlFor="clearance_yes">Yes</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="false" id="clearance_no" />
                        <Label htmlFor="clearance_no">No</Label>
                      </div>
                    </RadioGroup>
                    {errors.overhead_safe_clearance && (
                      <p className="text-sm text-red-600">{errors.overhead_safe_clearance.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="locate_required_date">Locate Required Date *</Label>
                    <Input
                      id="locate_required_date"
                      type="date"
                      min={minimumDate}
                      {...register("locate_required_date")}
                    />
                    <p className="text-xs text-gray-600">
                      Must be at least 2 business days from today
                    </p>
                    {errors.locate_required_date && (
                      <p className="text-sm text-red-600">{errors.locate_required_date.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="work_start_date">Work Start Date *</Label>
                    <Input
                      id="work_start_date"
                      type="date"
                      {...register("work_start_date")}
                    />
                    <p className="text-xs text-gray-600">
                      Must be after locate required date
                    </p>
                    {errors.work_start_date && (
                      <p className="text-sm text-red-600">{errors.work_start_date.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Site Details */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Site Details
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="site_contact_name">Site Contact Name *</Label>
                    <Input
                      id="site_contact_name"
                      {...register("site_contact_name")}
                      placeholder="Site supervisor name"
                    />
                    {errors.site_contact_name && (
                      <p className="text-sm text-red-600">{errors.site_contact_name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site_contact_phone">Site Contact Phone *</Label>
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
                  <Label htmlFor="work_description">Work Description *</Label>
                  <Textarea
                    id="work_description"
                    {...register("work_description")}
                    placeholder="Describe the excavation work to be performed, including depth, area, and purpose..."
                    rows={4}
                  />
                  <p className="text-xs text-gray-600">
                    Minimum 10 characters, maximum 1000 characters
                  </p>
                  {errors.work_description && (
                    <p className="text-sm text-red-600">{errors.work_description.message}</p>
                  )}
                </div>
              </div>

              {/* Location Map Upload */}
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Location Map Upload</h3>
                <p className="text-sm text-gray-600">
                  Please include a sketch or map with the dig area highlighted
                </p>

                {!uploadedFile ? (
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg font-medium text-gray-700 mb-2">
                      Click to upload location map
                    </p>
                    <p className="text-sm text-gray-600">
                      JPG or PNG files up to 5MB
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {uploadPreview && (
                            <img 
                              src={uploadPreview} 
                              alt="Uploaded map preview"
                              className="w-20 h-20 object-cover rounded border"
                            />
                          )}
                          <div>
                            <p className="font-medium">{uploadedFile.name}</p>
                            <p className="text-sm text-gray-600">
                              {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeUploadedFile}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <Button 
                  type="submit" 
                  disabled={isSubmitting || isEmergency}
                  className="w-full"
                >
                  {isSubmitting ? "Submitting..." : "Submit Locate Request"}
                </Button>
                
                {isEmergency && (
                  <p className="text-center text-sm text-red-600 mt-2">
                    Emergency requests cannot be submitted online. Please call 1-877-428-6004.
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}