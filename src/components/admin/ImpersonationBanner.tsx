import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { X, UserX } from 'lucide-react';
import { toast } from 'sonner';

export const ImpersonationBanner: React.FC = () => {
  const { isImpersonating, impersonatingUser, originalUser, stopImpersonation } = useAuth();

  if (!isImpersonating || !impersonatingUser || !originalUser) {
    return null;
  }

  const handleStopImpersonation = async () => {
    try {
      await stopImpersonation();
      toast.success(`Stopped impersonating ${impersonatingUser.full_name}`);
      window.location.reload(); // Reload to refresh the entire app context
    } catch (error) {
      console.error('Error stopping impersonation:', error);
      toast.error('Failed to stop impersonation');
    }
  };

  return (
    <div className="bg-red-600 text-white px-4 py-3 flex items-center justify-between shadow-md relative z-50">
      <div className="flex items-center gap-3">
        <UserX className="h-5 w-5 text-red-200" />
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
          <span className="font-semibold text-sm sm:text-base">
            You are impersonating {impersonatingUser.full_name}
          </span>
          <span className="text-red-200 text-xs sm:text-sm">
            ({impersonatingUser.email} • {impersonatingUser.portal_role})
          </span>
        </div>
      </div>
      
      <Button
        onClick={handleStopImpersonation}
        size="sm"
        variant="ghost"
        className="bg-red-700 hover:bg-red-800 text-white border-red-500 hover:border-red-400 flex-shrink-0"
      >
        <X className="h-4 w-4 mr-2" />
        Exit Impersonation
      </Button>
    </div>
  );
};