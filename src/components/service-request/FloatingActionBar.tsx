
import React from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Save } from 'lucide-react';

interface FloatingActionBarProps {
  onBack?: () => void;
  onNext?: () => void;
  onSave?: () => void;
  nextDisabled?: boolean;
  showBack?: boolean;
  showNext?: boolean;
  showSave?: boolean;
  nextLabel?: string;
  backLabel?: string;
}

export const FloatingActionBar: React.FC<FloatingActionBarProps> = ({
  onBack,
  onNext,
  onSave,
  nextDisabled = false,
  showBack = true,
  showNext = true,
  showSave = true,
  nextLabel = "Next",
  backLabel = "Back"
}) => {
  return (
    <div className="sticky bottom-0 bg-white border-t border-gray-200 pt-4 pb-4 z-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {showBack && onBack && (
            <Button
              variant="outline"
              onClick={onBack}
              className="flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {backLabel}
            </Button>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          {showSave && onSave && (
            <Button
              variant="outline"
              onClick={onSave}
              className="flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Progress
            </Button>
          )}
          {showNext && onNext && (
            <Button
              onClick={onNext}
              disabled={nextDisabled}
              className="flex items-center bg-pse-teal hover:bg-pse-tealDark text-white"
            >
              {nextLabel}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
