
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RelocationRequest } from '@/types/project';
import { Upload } from 'lucide-react';
import { useState } from "react";
import { Textarea } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";

interface ProjectRelocationProps {
  relocationRequest: RelocationRequest;
}

const relocationSchema = z.object({
  required: z.boolean(),
  details: z.string().optional(),
  reason: z.string().optional()
});

type RelocationFormValues = z.infer<typeof relocationSchema>;

export const ProjectRelocation: React.FC<ProjectRelocationProps> = ({ relocationRequest }) => {
  const [mapUploaded, setMapUploaded] = useState<boolean>(relocationRequest.siteMapUploaded);
  
  const form = useForm<RelocationFormValues>({
    resolver: zodResolver(relocationSchema),
    defaultValues: {
      required: relocationRequest.required,
      details: relocationRequest.details || '',
      reason: relocationRequest.reason || ''
    }
  });

  const onSubmit = (data: RelocationFormValues) => {
    // In a real app, this would save to the backend
    console.log("Relocation request updated:", data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Relocation or Removal Requests</CardTitle>
        <CardDescription>Request to move or remove existing gas infrastructure</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="relocation-required"
                  checked={form.watch("required")}
                  onChange={(e) => form.setValue("required", e.target.checked)}
                  className="h-4 w-4 border-gray-300 rounded text-pse-blue focus:ring-pse-blue"
                />
                <label htmlFor="relocation-required" className="text-sm font-medium">
                  This project requires moving or removing existing gas infrastructure
                </label>
              </div>
            </div>
            
            {form.watch("required") && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="details"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What needs to be moved or removed?</FormLabel>
                      <FormControl>
                        <textarea
                          className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-pse-blue focus:ring-pse-blue"
                          rows={3}
                          placeholder="Describe the infrastructure that needs to be relocated"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reason for relocation</FormLabel>
                      <FormControl>
                        <textarea
                          className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-pse-blue focus:ring-pse-blue"
                          rows={3}
                          placeholder="Explain why this infrastructure needs to be relocated"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <div className="space-y-2">
                  <p className="text-sm font-medium">Mark Site Plan with Relocation Details</p>
                  
                  {mapUploaded ? (
                    <div className="flex justify-between items-center border rounded p-2 text-sm">
                      <span>Site plan with markings uploaded</span>
                      <div className="space-x-2">
                        <Button variant="outline" size="sm">View</Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => document.getElementById('site-map-upload')?.click()}
                        >
                          Replace
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-dashed rounded-md p-6 text-center">
                      <input
                        id="site-map-upload"
                        type="file"
                        accept=".pdf,.jpg,.png,.dwg"
                        className="hidden"
                        onChange={() => setMapUploaded(true)}
                      />
                      <Button 
                        type="button"
                        variant="outline" 
                        className="mx-auto"
                        onClick={() => document.getElementById('site-map-upload')?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" /> Upload Marked Site Plan
                      </Button>
                      <p className="text-sm text-gray-500 mt-2">PDF, JPG, PNG or DWG</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <Button type="submit" className="bg-pse-blue hover:bg-blue-700">
              Save Relocation Request
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
