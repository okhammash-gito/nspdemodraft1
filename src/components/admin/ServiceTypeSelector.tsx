
import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ServiceTypeSelectorProps {
  selectedType: 'all' | 'electric' | 'gas';
  onTypeChange: (type: 'all' | 'electric' | 'gas') => void;
  electricCount: number;
  gasCount: number;
  totalCount: number;
}

export const ServiceTypeSelector: React.FC<ServiceTypeSelectorProps> = ({
  selectedType,
  onTypeChange,
  electricCount,
  gasCount,
  totalCount
}) => {
  return (
    <div className="flex items-center space-x-2 mb-6">
      <span className="text-sm font-medium text-gray-700">Service Type:</span>
      
      <Button
        variant={selectedType === 'all' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onTypeChange('all')}
        className="flex items-center gap-2"
      >
        All Services
        <Badge variant="secondary" className="ml-1">
          {totalCount}
        </Badge>
      </Button>
      
      <Button
        variant={selectedType === 'electric' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onTypeChange('electric')}
        className="flex items-center gap-2"
      >
        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
        Electric
        <Badge variant="secondary" className="ml-1">
          {electricCount}
        </Badge>
      </Button>
      
      <Button
        variant={selectedType === 'gas' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onTypeChange('gas')}
        className="flex items-center gap-2"
      >
        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
        Gas
        <Badge variant="secondary" className="ml-1">
          {gasCount}
        </Badge>
      </Button>
    </div>
  );
};
