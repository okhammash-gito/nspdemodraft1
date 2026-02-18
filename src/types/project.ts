
export interface ProjectStage {
  name: string;
  completed: boolean;
  current: boolean;
}

export interface Document {
  id: string;
  name: string;
  uploaded: string;
  type: string;
  status: string;
  // PSE admin-specific document properties
  reviewStatus?: string;
  version?: string;
  assignedReviewer?: string;
  tags?: string[];
  comments?: any[];
  markups?: any[];
  criticalForNextPhase?: boolean;
  internalNotes?: any[];
  complianceChecked?: boolean;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
}

export interface RequiredDocument {
  name: string;
  status: string;
  required: boolean;
}

export interface TimelineEvent {
  date: string;
  time: string;
  event: string;
  user: string;
}

export interface Message {
  id: string;
  date: string;
  time: string;
  sender: string;
  role: string;
  message: string;
  category: string;
}

export interface Signature {
  name: string;
  signed: boolean;
  date: string | null;
}

export interface Billing {
  constructionContact: string;
  ongoingBillingInfo: string;
  estimateAvailable: boolean;
  signatures: Signature[];
}

export interface InspectionSchedule {
  date: string;
  time: string;
}

export interface ProjectManagers {
  pse: string;
  builder: string;
}

export interface Building {
  id: string;
  number: string;
  address: string;
  unitCount: number;
  meterCount: number;
  units: Unit[];
  totalBTU: number;
  deliveryPressure: string;
}

export interface Unit {
  id: string;
  number: string;
  type: 'Apartment' | 'Condo' | 'Townhome';
  gasLoads: GasLoad[];
  btu: number;
}

export interface GasLoad {
  type: 'Dryer' | 'Heating' | 'Water Heater' | 'Range' | 'Fireplace' | 'Other';
  btu: number;
}

export interface TrenchingDetails {
  type: 'Customer' | 'PSE';
  mapUploaded: boolean;
  mapUrl?: string;
  meteringPreference: 'Exterior' | 'In-Unit';
  hasGasManifold: boolean;
  gasManifoldDetails?: string;
}

export interface RelocationRequest {
  required: boolean;
  details?: string;
  reason?: string;
  siteMapUploaded: boolean;
  siteMapUrl?: string;
}

// Import the new types
import { Contact, ProjectManager, BillingInformation } from './contact';

export interface Project {
  id: string;
  name: string;
  type: string; // e.g., "100E", "400E", "100E+100G", "400G", "solar-install", "EV-charger", "battery-storage", "solar-battery"
  address: string;
  status: string;
  serviceType: string;
  lastUpdated: string;
  nextAction: string;
  progress: number;
  currentStage: string;
  alert: boolean;
  alertMessage?: string;
  assignedPM: ProjectManagers;
  submissionDate: string;
  panelSize: string;
  tempPowerNeeded: string;
  permitNumber: string;
  permitStatus: string;
  permitExpiration: string;
  inspectionSchedule: InspectionSchedule | null;
  stages: ProjectStage[];
  documents: Document[];
  requiredDocuments: RequiredDocument[];
  timeline: TimelineEvent[];
  communications: Message[];
  billing: Billing;
  
  // Enhanced contact and billing information
  builderProjectManager?: ProjectManager;
  pseProjectManager?: ProjectManager;
  contacts: Contact[];
  billingInformation?: BillingInformation;
  
  // 400G specific fields
  buildings?: Building[];
  trenchingDetails?: TrenchingDetails;
  relocationRequest?: RelocationRequest;
  siteOwner?: string;
  numberOfBuildings?: number;
  totalUnits?: number;
  totalMeters?: number;
  
  // PSE admin-specific project properties
  builder?: string;
  currentPhase?: number;
  submittedDate?: string;
  targetCompletion?: string;
  
  // Solar-specific fields
  solarSystemSize?: string;
  panelCount?: number;
  inverterType?: string;
  annualProductionEstimate?: string;
  rebateAmount?: string;
  netMeteringEligible?: boolean;
  
  // EV Charger-specific fields
  chargerCount?: number;
  chargerType?: string;
  totalLoad?: string;
  chargerMake?: string;
  chargerModel?: string;
  rebateEligible?: boolean;
  estimatedRebate?: string;
  
  // Battery-specific fields
  batteryCapacity?: string;
  batteryPower?: string;
  batteryManufacturer?: string;
  batteryModel?: string;
  backupCapable?: boolean;
  gridServicesEligible?: boolean;
  
  // Combined solar+battery fields
  combinedRebateAmount?: string;
}
