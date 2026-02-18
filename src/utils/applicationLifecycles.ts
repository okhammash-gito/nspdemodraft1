
export interface LifecyclePhase {
  id: number;
  name: string;
  color: string;
  participants: string[];
  triggers: string[];
  outputs: string[];
  duration?: string;
  serviceTypes: ('electric' | 'gas')[];
}

export const lifecyclePhases: LifecyclePhase[] = [
  // Electric Service Lifecycle (1-9)
  {
    id: 1,
    name: "Application Received",
    color: "bg-blue-100 text-blue-800",
    participants: ["Customer", "PSE Admin"],
    triggers: ["Customer submission", "Online portal"],
    outputs: ["Application number", "Initial review"],
    duration: "1-2 days",
    serviceTypes: ['electric']
  },
  {
    id: 2,
    name: "Application Review",
    color: "bg-yellow-100 text-yellow-800",
    participants: ["PSE Admin", "Engineering"],
    triggers: ["Complete application", "Document verification"],
    outputs: ["Review approval", "Requirements list"],
    duration: "3-5 days",
    serviceTypes: ['electric']
  },
  {
    id: 3,
    name: "Engineering Design",
    color: "bg-orange-100 text-orange-800",
    participants: ["Engineering Team", "Design Review"],
    triggers: ["Approved application", "Site survey"],
    outputs: ["Technical design", "Material list"],
    duration: "5-10 days",
    serviceTypes: ['electric']
  },
  {
    id: 4,
    name: "Cost Estimate",
    color: "bg-purple-100 text-purple-800",
    participants: ["Cost Estimator", "Finance"],
    triggers: ["Completed design", "Material costs"],
    outputs: ["Cost estimate", "Payment terms"],
    duration: "2-3 days",
    serviceTypes: ['electric']
  },
  {
    id: 5,
    name: "Customer Approval",
    color: "bg-indigo-100 text-indigo-800",
    participants: ["Customer", "Account Manager"],
    triggers: ["Cost estimate delivery", "Customer decision"],
    outputs: ["Signed agreement", "Payment authorization"],
    duration: "5-14 days",
    serviceTypes: ['electric']
  },
  {
    id: 6,
    name: "Construction",
    color: "bg-amber-100 text-amber-800",
    participants: ["Construction Crew", "Project Manager"],
    triggers: ["Approved estimate", "Material delivery"],
    outputs: ["Service installation", "Construction completion"],
    duration: "3-7 days",
    serviceTypes: ['electric']
  },
  {
    id: 7,
    name: "Inspection",
    color: "bg-cyan-100 text-cyan-800",
    participants: ["Inspector", "QA Team"],
    triggers: ["Construction complete", "Safety check"],
    outputs: ["Inspection certificate", "Compliance approval"],
    duration: "1-2 days",
    serviceTypes: ['electric']
  },
  {
    id: 8,
    name: "Energization",
    color: "bg-green-100 text-green-800",
    participants: ["Operations", "Field Crew"],
    triggers: ["Passed inspection", "Safety clearance"],
    outputs: ["Live service", "Meter activation"],
    duration: "1 day",
    serviceTypes: ['electric']
  },
  {
    id: 9,
    name: "Service Complete",
    color: "bg-emerald-100 text-emerald-800",
    participants: ["Customer", "Account Manager"],
    triggers: ["Energized service", "Final verification"],
    outputs: ["Service handover", "Final documentation"],
    duration: "1 day",
    serviceTypes: ['electric']
  },

  // Gas Service Lifecycle (10-19)
  {
    id: 10,
    name: "Application Received",
    color: "bg-blue-100 text-blue-800",
    participants: ["Customer", "PSE Gas Admin"],
    triggers: ["Customer submission", "Gas service request"],
    outputs: ["Application number", "Initial review"],
    duration: "1-2 days",
    serviceTypes: ['gas']
  },
  {
    id: 11,
    name: "Application Review",
    color: "bg-yellow-100 text-yellow-800",
    participants: ["PSE Gas Admin", "Gas Engineering"],
    triggers: ["Complete application", "BTU load verification"],
    outputs: ["Review approval", "Gas requirements"],
    duration: "3-5 days",
    serviceTypes: ['gas']
  },
  {
    id: 12,
    name: "Gas Engineering Design",
    color: "bg-orange-100 text-orange-800",
    participants: ["Gas Engineering", "Design Review"],
    triggers: ["Approved application", "Site survey", "BTU calculations"],
    outputs: ["Gas system design", "Pressure calculations"],
    duration: "7-14 days",
    serviceTypes: ['gas']
  },
  {
    id: 13,
    name: "Permitting Coordination",
    color: "bg-purple-100 text-purple-800",
    participants: ["Permitting Team", "Local Authorities"],
    triggers: ["Design approval", "Permit applications"],
    outputs: ["Permits issued", "Regulatory compliance"],
    duration: "10-21 days",
    serviceTypes: ['gas']
  },
  {
    id: 14,
    name: "Cost Estimate",
    color: "bg-indigo-100 text-indigo-800",
    participants: ["Cost Estimator", "Gas Finance"],
    triggers: ["Permitted design", "Material costs"],
    outputs: ["Cost estimate", "Payment terms"],
    duration: "3-5 days",
    serviceTypes: ['gas']
  },
  {
    id: 15,
    name: "Customer Approval",
    color: "bg-pink-100 text-pink-800",
    participants: ["Customer", "Gas Account Manager"],
    triggers: ["Cost estimate delivery", "Customer decision"],
    outputs: ["Signed agreement", "Payment authorization"],
    duration: "5-14 days",
    serviceTypes: ['gas']
  },
  {
    id: 16,
    name: "Trenching & Installation",
    color: "bg-amber-100 text-amber-800",
    participants: ["Construction Crew", "Excavation Team"],
    triggers: ["Approved estimate", "Excavation permits"],
    outputs: ["Gas lines installed", "Trenching complete"],
    duration: "5-14 days",
    serviceTypes: ['gas']
  },
  {
    id: 17,
    name: "Pressure Testing",
    color: "bg-cyan-100 text-cyan-800",
    participants: ["Gas Inspector", "Safety Team"],
    triggers: ["Installation complete", "System integrity"],
    outputs: ["Pressure test results", "Safety certification"],
    duration: "1-2 days",
    serviceTypes: ['gas']
  },
  {
    id: 18,
    name: "Gas Activation",
    color: "bg-green-100 text-green-800",
    participants: ["Gas Operations", "Field Crew"],
    triggers: ["Passed pressure test", "Safety clearance"],
    outputs: ["Live gas service", "Meter activation"],
    duration: "1 day",
    serviceTypes: ['gas']
  },
  {
    id: 19,
    name: "Service Complete",
    color: "bg-emerald-100 text-emerald-800",
    participants: ["Customer", "Gas Account Manager"],
    triggers: ["Activated service", "Final verification"],
    outputs: ["Service handover", "Final documentation"],
    duration: "1 day",
    serviceTypes: ['gas']
  }
];

export const getLifecyclePhasesForService = (serviceType: 'electric' | 'gas'): LifecyclePhase[] => {
  return lifecyclePhases.filter(phase => phase.serviceTypes.includes(serviceType));
};

export const getPhaseById = (id: number): LifecyclePhase | undefined => {
  return lifecyclePhases.find(phase => phase.id === id);
};
