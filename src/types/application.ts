
export interface Application {
  id: string;
  builderName: string;
  projectName: string;
  serviceType: 'electric' | 'gas' | 'combined';
  specificServiceType: string; // "Underground Electric", "Single-Family Gas", etc.
  currentPhase: number;
  submittedDate: string;
  lastUpdated: string;
  assignedTo: string | null;
  priority: 'High' | 'Medium' | 'Low';
  estimatedCompletion: string;
  progress: number;
  
  // Gas-specific fields
  btuLoad?: number;
  pressureRequirement?: string;
  meteringType?: string;
  permitNumbers?: string[];
  gasManifoldRequired?: boolean;
  seismicShutoffRequired?: boolean;
  
  // Electric-specific fields
  serviceSize?: string;
  voltage?: string;
  temporaryPowerNeeded?: boolean;
  
  // Common fields
  address: string;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
  notes?: string;
  documents?: string[];
  
  // Document review status
  documentsStatus?: {
    total: number;
    approved: number;
    pending: number;
    needsRevision: number;
    criticalPending: number; // Documents that block phase progression
  };

  // PSE Admin workflow fields
  internalStatus?: 'initial-review' | 'engineering-assessment' | 'design-approval' | 
                   'permit-processing' | 'construction-ready' | 'field-inspection' | 
                   'final-approval' | 'project-complete';
  
  internalNotes?: {
    id: string;
    author: string;
    content: string;
    timestamp: string;
    type: 'general' | 'safety' | 'compliance' | 'technical';
  }[];
  
  complianceChecks?: {
    safety: boolean;
    environmental: boolean;
    codeCompliance: boolean;
    permitRequirements: boolean;
  };
  
  riskAssessment?: {
    level: 'low' | 'medium' | 'high' | 'critical';
    factors: string[];
    mitigationPlan?: string;
  };
  
  internalApprovals?: {
    engineering: boolean;
    safety: boolean;
    fieldOperations: boolean;
    management: boolean;
  };
  
  resourceAllocation?: {
    assignedEngineer?: string;
    assignedInspector?: string;
    estimatedHours?: number;
    scheduledDate?: string;
  };
}
