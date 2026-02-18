
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrenchingDetails } from '@/types/project';
import { Check, Upload } from 'lucide-react';
import { useState } from "react";
import { RadioGroup } from "@/components/ui/radio-group";
import { FormControl, FormItem, Form, FormLabel } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

interface ProjectTrenchingProps {
  trenchingDetails: TrenchingDetails;
}

const trenchingSchema = z.object({
  trenchingType: z.enum(["Customer", "PSE"]),
  meteringPreference: z.enum(["Exterior", "In-Unit"]),
  hasGasManifold: z.boolean(),
  gasManifoldDetails: z.string().optional()
});

type TrenchingFormValues = z.infer<typeof trenchingSchema>;

export const ProjectTrenching: React.FC<ProjectTrenchingProps> = ({ trenchingDetails }) => {
  const [mapPreview, setMapPreview] = useState<string | null>(trenchingDetails.mapUrl || null);
  
  const form = useForm<TrenchingFormValues>({
    resolver: zodResolver(trenchingSchema),
    defaultValues: {
      trenchingType: trenchingDetails.type,
      meteringPreference: trenchingDetails.meteringPreference,
      hasGasManifold: trenchingDetails.hasGasManifold,
      gasManifoldDetails: trenchingDetails.gasManifoldDetails
    }
  });

  const handleMapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, you'd upload the file to a server and get back a URL
      // Here we're just creating a local object URL for preview
      const previewUrl = URL.createObjectURL(file);
      setMapPreview(previewUrl);
    }
  };

  const onSubmit = (data: TrenchingFormValues) => {
    // In a real app, this would save to the backend
    console.log("Trenching details updated:", data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trenching & Metering Details</CardTitle>
        <CardDescription>Specify trenching preferences and metering configuration</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Trenching Selection */}
            <div className="space-y-4">
              <h3 className="text-base font-medium">Trenching Selection</h3>
              
              <RadioGroup 
                name="trenchingType" 
                value={form.watch("trenchingType")} 
                onValueChange={(value) => form.setValue("trenchingType", value as "Customer" | "PSE")}
                className="flex flex-col space-y-3"
              >
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <input
                      type="radio"
                      value="Customer"
                      id="customer-trenching"
                      checked={form.watch("trenchingType") === "Customer"}
                      onChange={() => {}}
                      className="h-4 w-4 border-gray-300 text-pse-blue focus:ring-pse-blue"
                    />
                  </FormControl>
                  <FormLabel className="font-normal" htmlFor="customer-trenching">
                    Customer Trenching
                  </FormLabel>
                </FormItem>
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <input
                      type="radio"
                      value="PSE"
                      id="pse-trenching"
                      checked={form.watch("trenchingType") === "PSE"}
                      onChange={() => {}}
                      className="h-4 w-4 border-gray-300 text-pse-blue focus:ring-pse-blue"
                    />
                  </FormControl>
                  <FormLabel className="font-normal" htmlFor="pse-trenching">
                    PSE Trenching
                  </FormLabel>
                </FormItem>
              </RadioGroup>
            </div>
            
            {/* Trench Map Upload */}
            <div className="space-y-4">
              <h3 className="text-base font-medium">Trench Route Map</h3>
              
              {mapPreview ? (
                <div className="border rounded-md p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <Check className="h-5 w-5 text-green-500 mr-2" />
                      <span className="text-sm">Map Uploaded</span>
                    </div>
                    <Button type="button" variant="outline" size="sm">View Map</Button>
                  </div>
                  <Button 
                    type="button"
                    variant="outline" 
                    className="w-full"
                    onClick={() => document.getElementById('map-upload')?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" /> Replace Map
                  </Button>
                </div>
              ) : (
                <div className="border border-dashed rounded-md p-6 text-center">
                  <input
                    id="map-upload"
                    type="file"
                    accept=".pdf,.jpg,.png,.dwg"
                    className="hidden"
                    onChange={handleMapUpload}
                  />
                  <Button 
                    type="button"
                    variant="outline" 
                    className="mx-auto"
                    onClick={() => document.getElementById('map-upload')?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" /> Upload Trench Route Map
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">PDF, JPG, PNG or DWG</p>
                </div>
              )}
            </div>
            
            {/* Metering Preference */}
            <div className="space-y-4">
              <h3 className="text-base font-medium">Metering Preference</h3>
              
              <RadioGroup 
                name="meteringPreference" 
                value={form.watch("meteringPreference")} 
                onValueChange={(value) => form.setValue("meteringPreference", value as "Exterior" | "In-Unit")}
                className="flex flex-col space-y-3"
              >
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <input
                      type="radio"
                      value="Exterior"
                      id="exterior-metering"
                      checked={form.watch("meteringPreference") === "Exterior"}
                      onChange={() => {}}
                      className="h-4 w-4 border-gray-300 text-pse-blue focus:ring-pse-blue"
                    />
                  </FormControl>
                  <FormLabel className="font-normal" htmlFor="exterior-metering">
                    Exterior banked meters
                  </FormLabel>
                </FormItem>
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <input
                      type="radio"
                      value="In-Unit"
                      id="in-unit-metering"
                      checked={form.watch("meteringPreference") === "In-Unit"}
                      onChange={() => {}}
                      className="h-4 w-4 border-gray-300 text-pse-blue focus:ring-pse-blue"
                    />
                  </FormControl>
                  <FormLabel className="font-normal" htmlFor="in-unit-metering">
                    In-unit meters
                  </FormLabel>
                </FormItem>
              </RadioGroup>
              
              {/* Gas Manifold Details */}
              <div className="space-y-2 mt-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="gas-manifold"
                    checked={form.watch("hasGasManifold")}
                    onChange={(e) => form.setValue("hasGasManifold", e.target.checked)}
                    className="h-4 w-4 border-gray-300 rounded text-pse-blue focus:ring-pse-blue"
                  />
                  <label htmlFor="gas-manifold" className="text-sm font-medium">
                    This project has a gas manifold
                  </label>
                </div>
                
                {form.watch("hasGasManifold") && (
                  <textarea
                    value={form.watch("gasManifoldDetails") || ""}
                    onChange={(e) => form.setValue("gasManifoldDetails", e.target.value)}
                    className="mt-2 block w-full rounded-md border-gray-300 shadow-sm focus:border-pse-blue focus:ring-pse-blue sm:text-sm"
                    rows={3}
                    placeholder="Provide details about the gas manifold configuration"
                  />
                )}
              </div>
            </div>
            
            <Button type="submit" className="bg-pse-blue hover:bg-blue-700">
              Save Trenching & Metering Details
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
