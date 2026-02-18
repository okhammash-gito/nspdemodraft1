
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { Plus } from 'lucide-react';

interface AddBuilderDialogProps {
  onAddBuilder: (builder: any) => void;
}

interface BuilderFormData {
  name: string;
  companyType: string;
  primaryContact: string;
  email: string;
  phone: string;
  region: string;
  assignedPM: string;
}

export const AddBuilderDialog: React.FC<AddBuilderDialogProps> = ({ onAddBuilder }) => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<BuilderFormData>({
    defaultValues: {
      name: '',
      companyType: '',
      primaryContact: '',
      email: '',
      phone: '',
      region: '',
      assignedPM: '',
    },
  });

  const onSubmit = (data: BuilderFormData) => {
    // Generate a new builder ID
    const newId = `BLD-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    
    const newBuilder = {
      id: newId,
      name: data.name,
      companyType: data.companyType,
      activeProjects: 0,
      lastSubmission: new Date().toISOString().split('T')[0],
      status: "Active",
      assignedPM: data.assignedPM,
      region: data.region,
      primaryContact: data.primaryContact,
      email: data.email,
      phone: data.phone,
      flags: [],
      performance: {
        avgApprovalDays: 0,
        reworkRate: 0,
        inspectionPassRate: 0,
        missedReadinessRate: 0
      }
    };

    onAddBuilder(newBuilder);
    
    toast({
      title: "Builder Added",
      description: `${data.name} has been successfully added to the system.`,
    });
    
    form.reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-pse-blue hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" />
          Add New Builder
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Builder</DialogTitle>
          <DialogDescription>
            Enter the details for the new builder organization.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Company name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter company name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="companyType"
              rules={{ required: "Company type is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select company type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Single-Family">Single-Family</SelectItem>
                      <SelectItem value="Multi-Family">Multi-Family</SelectItem>
                      <SelectItem value="Mixed-Use">Mixed-Use</SelectItem>
                      <SelectItem value="Commercial">Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="primaryContact"
              rules={{ required: "Primary contact is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Contact</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter primary contact name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              rules={{ 
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address"
                }
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="Enter email address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              rules={{ required: "Phone number is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter phone number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="region"
              rules={{ required: "Region is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Region</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="North Seattle">North Seattle</SelectItem>
                      <SelectItem value="South Seattle">South Seattle</SelectItem>
                      <SelectItem value="East Seattle">East Seattle</SelectItem>
                      <SelectItem value="West Seattle">West Seattle</SelectItem>
                      <SelectItem value="Bellevue">Bellevue</SelectItem>
                      <SelectItem value="Redmond">Redmond</SelectItem>
                      <SelectItem value="Tacoma">Tacoma</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="assignedPM"
              rules={{ required: "Assigned PM is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assigned PSE PM</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select PSE Project Manager" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Jenna T.">Jenna T.</SelectItem>
                      <SelectItem value="Mario S.">Mario S.</SelectItem>
                      <SelectItem value="David Chen">David Chen</SelectItem>
                      <SelectItem value="Lisa Park">Lisa Park</SelectItem>
                      <SelectItem value="Michael Johnson">Michael Johnson</SelectItem>
                      <SelectItem value="Sarah Williams">Sarah Williams</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-pse-blue hover:bg-blue-700">
                Add Builder
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
