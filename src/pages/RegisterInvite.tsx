import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Zap, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function RegisterInvite() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
  });
  const [inviteData, setInviteData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    validateInviteToken();
  }, [token]);

  async function validateInviteToken() {
    try {
      // In a real implementation, validate the invite token
      // For now, we'll just simulate it
      setTimeout(() => {
        setInviteData({
          email: "invited@example.com",
          company: "Example Corp",
          projectId: "project-123",
        });
        setFormData(prev => ({ ...prev, email: "invited@example.com" }));
        setIsValidating(false);
      }, 1000);
    } catch (error: any) {
      setError("Invalid or expired invitation link");
      setIsValidating(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Sign up the user with pre-filled data
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            invited: true,
            invite_token: token,
          },
        },
      });

      if (authError) throw authError;

      // Update user profile
      if (authData.user) {
        const { error: profileError } = await supabase
          .from("nsp_user_profiles")
          .update({
            full_name: formData.fullName,
            company_name: inviteData?.company,
            phone: formData.phone,
            user_type: "external",
          })
          .eq("id", authData.user.id);

        if (profileError) throw profileError;

        // Add user to the project they were invited to
        if (inviteData?.projectId) {
          const { error: roleError } = await supabase
            .from("project_roles")
            .insert({
              project_id: inviteData.projectId,
              user_id: authData.user.id,
              role: "project_member",
            });

          if (roleError) throw roleError;
        }
      }

      navigate("/dashboard");
    } catch (error: any) {
      setError(error.message || "An error occurred during registration");
    } finally {
      setIsLoading(false);
    }
  }

  if (isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mb-4" />
            <p>Validating invitation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!inviteData && !isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Alert variant="destructive">
              <AlertDescription>
                This invitation link is invalid or has expired.
              </AlertDescription>
            </Alert>
            <Link to="/register" className="mt-4">
              <Button>Register without invitation</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <UserPlus className="h-10 w-10 text-blue-600" />
          </div>
          <CardTitle className="text-2xl text-center">Accept Invitation</CardTitle>
          <CardDescription className="text-center">
            You've been invited to join {inviteData?.company}'s project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                disabled
                className="bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="(555) 123-4567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Create Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                disabled={isLoading}
                minLength={8}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Accepting invitation...
                </>
              ) : (
                "Accept & Create Account"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2">
          <div className="text-sm text-gray-600 text-center">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}