import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, ArrowRight, ArrowDown, FileText, CheckCircle, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  permitRequestSchema,
  siteInformationSchema,
  contractorInformationSchema,
  inspectionDetailsSchema,
  ELECTRICAL_PRODUCTS,
  INSPECTION_TYPES,
  CONSTRUCTION_TYPES,
  checkCertificateExpiration,
  formatPhoneNumber,
  type PermitRequest
} from "@/lib/validations/permit";

const STEPS = [
  { id: 1, title: "Site Information", description: "Property and customer details" },
  { id: 2, title: "Contractor Information", description: "Electrician and company details" },
  { id: 3, title: "Inspection Details", description: "Electrical work specifications" }
];

export default function WiringPermit() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
    trigger
  } = useForm<PermitRequest>({
    resolver: zodResolver(permitRequestSchema),
    mode: "onChange"
  });

  // Watch certificate expiration date for validation warnings
  const certificateExpirationDate = watch("certificate_expiration_date");
  const certificateExpiration = certificateExpirationDate 
    ? checkCertificateExpiration(certificateExpirationDate)
    : null;

  const nextStep = async () => {
    let isValid = false;
    
    switch (currentStep) {
      case 1:
        isValid = await trigger([
          "customer_first_name",
          "customer_last_name", 
          "lot_civic_number",
          "street_name",
          "city_town",
          "site_direction"
        ]);
        break;
      case 2:
        isValid = await trigger([
          "company_name",
          "electrician_name",
          "certificate_number",
          "certificate_expiration_date",
          "contractor_email",
          "contractor_phone",
          "contractor_permit_number"
        ]);
        break;
      case 3:
        isValid = await trigger([
          "service_type",
          "amps",
          "volts", 
          "classification",
          "electrical_products",
          "inspection_type",
          "construction_type",
          "estimated_installed_value",
          "requested_inspection_date"
        ]);
        break;
    }

    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: PermitRequest) => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data: permitData, error } = await supabase
        .from('permit_requests')
        .insert({
          ...data,
          submitted_by: user.id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success("Permit request submitted successfully!", {
        description: `Permit number: ${permitData.permit_number}`
      });

      navigate("/services/permits");
    } catch (error: any) {
      console.error("Error submitting permit request:", error);
      toast.error("Failed to submit permit request", {
        description: error.message
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between mb-8">
      {STEPS.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <div className={`
            flex items-center justify-center w-10 h-10 rounded-full border-2 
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
          <div className="ml-3">
            <p className={`text-sm font-medium ${
              currentStep >= step.id ? 'text-blue-600' : 'text-gray-500'
            }`}>
              {step.title}
            </p>
            <p className="text-xs text-gray-500">{step.description}</p>
          </div>
          {index < STEPS.length - 1 && (
            <ArrowRight className="w-5 h-5 text-gray-400 mx-4" />
          )}
        </div>
      ))}
    </div>
  );

  const renderSiteInformation = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="customer_first_name">First Name *</Label>
          <Input
            id="customer_first_name"
            {...register("customer_first_name")}
            placeholder="Enter first name"
          />
          {errors.customer_first_name && (
            <p className="text-sm text-red-600">{errors.customer_first_name.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="customer_last_name">Last Name *</Label>
          <Input
            id="customer_last_name"
            {...register("customer_last_name")}
            placeholder="Enter last name"
          />
          {errors.customer_last_name && (
            <p className="text-sm text-red-600">{errors.customer_last_name.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="lot_civic_number">Lot/Civic Number *</Label>
          <Input
            id="lot_civic_number"
            {...register("lot_civic_number")}
            placeholder="123"
          />
          {errors.lot_civic_number && (
            <p className="text-sm text-red-600">{errors.lot_civic_number.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="street_name">Street Name *</Label>
          <Input
            id="street_name"
            {...register("street_name")}
            placeholder="Main Street"
          />
          {errors.street_name && (
            <p className="text-sm text-red-600">{errors.street_name.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="city_town">City/Town *</Label>
        <Input
          id="city_town"
          {...register("city_town")}
          placeholder="Halifax"
        />
        {errors.city_town && (
          <p className="text-sm text-red-600">{errors.city_town.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="site_direction">Site Direction (Optional)</Label>
        <Textarea
          id="site_direction"
          {...register("site_direction")}
          placeholder="Provide additional directions to locate the property"
          rows={3}
        />
        {errors.site_direction && (
          <p className="text-sm text-red-600">{errors.site_direction.message}</p>
        )}
      </div>
    </div>
  );

  const renderContractorInformation = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="company_name">Company Name *</Label>
        <Input
          id="company_name"
          {...register("company_name")}
          placeholder="ABC Electric Ltd."
        />
        {errors.company_name && (
          <p className="text-sm text-red-600">{errors.company_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="electrician_name">Electrician Name *</Label>
        <Input
          id="electrician_name"
          {...register("electrician_name")}
          placeholder="John Smith"
        />
        {errors.electrician_name && (
          <p className="text-sm text-red-600">{errors.electrician_name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="certificate_number">Certificate Number *</Label>
          <Input
            id="certificate_number"
            {...register("certificate_number")}
            placeholder="EL12345"
            style={{ textTransform: 'uppercase' }}
          />
          {errors.certificate_number && (
            <p className="text-sm text-red-600">{errors.certificate_number.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="certificate_expiration_date">Certificate Expiration Date *</Label>
          <Input
            id="certificate_expiration_date"
            type="date"
            {...register("certificate_expiration_date")}
          />
          {errors.certificate_expiration_date && (
            <p className="text-sm text-red-600">{errors.certificate_expiration_date.message}</p>
          )}
          {certificateExpiration && (
            <div className="mt-2">
              {certificateExpiration.isExpired && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Certificate expired {Math.abs(certificateExpiration.daysUntilExpiration)} days ago
                  </AlertDescription>
                </Alert>
              )}
              {certificateExpiration.isExpiringSoon && !certificateExpiration.isExpired && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Certificate expires in {certificateExpiration.daysUntilExpiration} days
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contractor_email">Email *</Label>
          <Input
            id="contractor_email"
            type="email"
            {...register("contractor_email")}
            placeholder="john@abcelectric.ca"
          />
          {errors.contractor_email && (
            <p className="text-sm text-red-600">{errors.contractor_email.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contractor_phone">Phone Number *</Label>
          <Input
            id="contractor_phone"
            {...register("contractor_phone")}
            placeholder="902-555-0123"
          />
          {errors.contractor_phone && (
            <p className="text-sm text-red-600">{errors.contractor_phone.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contractor_permit_number">Permit Number (Optional)</Label>
        <Input
          id="contractor_permit_number"
          {...register("contractor_permit_number")}
          placeholder="P123456"
        />
        {errors.contractor_permit_number && (
          <p className="text-sm text-red-600">{errors.contractor_permit_number.message}</p>
        )}
      </div>
    </div>
  );

  const renderInspectionDetails = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="service_type">Service Type *</Label>
          <Select onValueChange={(value) => setValue("service_type", value as "existing" | "new")}>
            <SelectTrigger>
              <SelectValue placeholder="Select service type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="existing">Existing</SelectItem>
              <SelectItem value="new">New</SelectItem>
            </SelectContent>
          </Select>
          {errors.service_type && (
            <p className="text-sm text-red-600">{errors.service_type.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="amps">Amps *</Label>
          <Input
            id="amps"
            type="number"
            {...register("amps", { valueAsNumber: true })}
            placeholder="200"
          />
          {errors.amps && (
            <p className="text-sm text-red-600">{errors.amps.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="volts">Volts *</Label>
          <Input
            id="volts"
            type="number"
            {...register("volts", { valueAsNumber: true })}
            placeholder="240"
          />
          {errors.volts && (
            <p className="text-sm text-red-600">{errors.volts.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="classification">Classification *</Label>
        <Select onValueChange={(value) => setValue("classification", value as "residential" | "commercial")}>
          <SelectTrigger>
            <SelectValue placeholder="Select classification" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="residential">Residential</SelectItem>
            <SelectItem value="commercial">Commercial</SelectItem>
          </SelectContent>
        </Select>
        {errors.classification && (
          <p className="text-sm text-red-600">{errors.classification.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Electrical Products *</Label>
        <div className="grid grid-cols-2 gap-2 p-4 border rounded-lg">
          {ELECTRICAL_PRODUCTS.map((product) => (
            <div key={product} className="flex items-center space-x-2">
              <Checkbox
                id={product}
                onCheckedChange={(checked) => {
                  const currentProducts = getValues("electrical_products") || [];
                  if (checked) {
                    setValue("electrical_products", [...currentProducts, product]);
                  } else {
                    setValue("electrical_products", currentProducts.filter(p => p !== product));
                  }
                }}
              />
              <Label htmlFor={product} className="text-sm">{product}</Label>
            </div>
          ))}
        </div>
        {errors.electrical_products && (
          <p className="text-sm text-red-600">{errors.electrical_products.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="inspection_type">Inspection Type *</Label>
          <Select onValueChange={(value) => setValue("inspection_type", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select inspection type" />
            </SelectTrigger>
            <SelectContent>
              {INSPECTION_TYPES.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.inspection_type && (
            <p className="text-sm text-red-600">{errors.inspection_type.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="construction_type">Construction Type *</Label>
          <Select onValueChange={(value) => setValue("construction_type", value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select construction type" />
            </SelectTrigger>
            <SelectContent>
              {CONSTRUCTION_TYPES.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.construction_type && (
            <p className="text-sm text-red-600">{errors.construction_type.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="estimated_installed_value">Estimated Installed Value ($) *</Label>
          <Input
            id="estimated_installed_value"
            type="number"
            step="0.01"
            {...register("estimated_installed_value", { valueAsNumber: true })}
            placeholder="15000.00"
          />
          {errors.estimated_installed_value && (
            <p className="text-sm text-red-600">{errors.estimated_installed_value.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="requested_inspection_date">Requested Inspection Date *</Label>
          <Input
            id="requested_inspection_date"
            type="date"
            {...register("requested_inspection_date")}
          />
          {errors.requested_inspection_date && (
            <p className="text-sm text-red-600">{errors.requested_inspection_date.message}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return renderSiteInformation();
      case 2:
        return renderContractorInformation();
      case 3:
        return renderInspectionDetails();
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
              Wiring Permit Request
            </CardTitle>
            <CardDescription>
              Submit electrical wiring permit application - Step {currentStep} of {STEPS.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderStepIndicator()}
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="bg-white p-6 rounded-lg border">
                <h3 className="text-lg font-medium mb-4">
                  {STEPS[currentStep - 1].title}
                </h3>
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

                {currentStep < 3 ? (
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit Permit Request"}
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