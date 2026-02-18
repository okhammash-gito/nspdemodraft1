
export interface ServiceTypeConfig {
  id: string;
  name: string;
  requiresLoadCalculation: boolean;
  requiresTemporaryPower: boolean;
  requiresInspection: boolean;
  requiresGasRequirements?: boolean;
  requiresApplianceLoad?: boolean;
  requiresGasMetering?: boolean;
  requiresNonResidentialSpaces?: boolean;
  requiresZeroLotLine?: boolean;
  requiresEVChargerDetails?: boolean;
  requiresSolarDetails?: boolean;
  requiresBatteryDetails?: boolean;
  requiresInterconnection?: boolean;
  maxServiceSize: string[];
  allowedVoltages: string[];
  specialRequirements: string[];
  chargerLevels?: string[];
  rebates?: { standard: number; incomeQualifying: number };
  maxSystemSize?: string;
  interconnectionSteps?: string[];
  gasSpecific?: {
    requiresBTUCalculation: boolean;
    requiresPressureRegulation: boolean;
    requiresSeismicShutoff: boolean;
    maxBTUCapacity?: number;
    allowedPressures: string[];
  };
  documentRequirements?: {
    required: string[];
    optional: string[];
    gasSpecific?: string[];
  };
}

export const serviceTypeConfigs: Record<string, ServiceTypeConfig> = {
  '100E': {
    id: '100E',
    name: 'Single Family Residential Electric',
    requiresLoadCalculation: true,
    requiresTemporaryPower: false,
    requiresInspection: true,
    maxServiceSize: ['100A', '200A'],
    allowedVoltages: ['120/240V'],
    specialRequirements: ['Underground Service', 'Overhead Service', 'Generator Ready'],
    documentRequirements: {
      required: ['site-plan', 'electrical-plan'],
      optional: ['building-permit', 'survey'],
    }
  },
  '400E': {
    id: '400E',
    name: 'Multi-Family Residential Electric',
    requiresLoadCalculation: true,
    requiresTemporaryPower: true,
    requiresInspection: true,
    maxServiceSize: ['200A', '400A', '600A'],
    allowedVoltages: ['120/240V', '120/208V'],
    specialRequirements: ['CT Cabinet Required', 'Multiple Meters', 'Fire Alarm Integration'],
    documentRequirements: {
      required: ['site-plan', 'electrical-plan', 'building-permit'],
      optional: ['survey', 'fire-alarm-plan'],
    }
  },
  '201E': {
    id: '201E',
    name: 'Non-Residential Electric',
    requiresLoadCalculation: true,
    requiresTemporaryPower: true,
    requiresInspection: true,
    maxServiceSize: ['200A', '400A', '600A', '800A', '1000A'],
    allowedVoltages: ['120/240V', '120/208V', '277/480V'],
    specialRequirements: ['Three Phase Required', 'High Voltage', 'Emergency Disconnect', 'Backup Generator'],
    documentRequirements: {
      required: ['site-plan', 'electrical-plan', 'building-permit', 'load-calculation'],
      optional: ['survey', 'generator-plan'],
    }
  },
  '100G': {
    id: '100G',
    name: 'Single Family Residential Gas',
    requiresLoadCalculation: false,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresGasRequirements: true,
    requiresApplianceLoad: true,
    requiresGasMetering: true,
    requiresNonResidentialSpaces: false,
    requiresZeroLotLine: false,
    maxServiceSize: [],
    allowedVoltages: [],
    specialRequirements: ['Gas Line Size', 'Earthquake Shutoff Valve'],
    gasSpecific: {
      requiresBTUCalculation: true,
      requiresPressureRegulation: true,
      requiresSeismicShutoff: true,
      maxBTUCapacity: 200000,
      allowedPressures: ['0.5 psi', '2 psi']
    },
    documentRequirements: {
      required: ['site-plan', 'gas-plan'],
      optional: ['building-permit', 'survey'],
      gasSpecific: ['appliance-schedule', 'gas-load-calculation']
    }
  },
  '400G': {
    id: '400G',
    name: 'Multi-Family Residential Gas',
    requiresLoadCalculation: false,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresGasRequirements: true,
    requiresApplianceLoad: true,
    requiresGasMetering: true,
    requiresNonResidentialSpaces: true,
    requiresZeroLotLine: true,
    maxServiceSize: [],
    allowedVoltages: [],
    specialRequirements: ['Multiple Meters', 'Seismic Shutoff', 'Commercial Grade Regulators'],
    gasSpecific: {
      requiresBTUCalculation: true,
      requiresPressureRegulation: true,
      requiresSeismicShutoff: true,
      maxBTUCapacity: 1000000,
      allowedPressures: ['0.5 psi', '2 psi', '5 psi']
    },
    documentRequirements: {
      required: ['site-plan', 'gas-plan', 'building-permit'],
      optional: ['survey', 'utility-plan'],
      gasSpecific: ['appliance-schedule', 'gas-load-calculation', 'meter-configuration', 'pressure-regulation-plan']
    }
  },
  '201G': {
    id: '201G',
    name: 'Non-Residential Gas',
    requiresLoadCalculation: false,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresGasRequirements: true,
    requiresApplianceLoad: true,
    requiresGasMetering: true,
    requiresNonResidentialSpaces: true,
    requiresZeroLotLine: false,
    maxServiceSize: [],
    allowedVoltages: [],
    specialRequirements: ['High Pressure Service', 'Industrial Metering', 'Emergency Shutoff Systems'],
    gasSpecific: {
      requiresBTUCalculation: true,
      requiresPressureRegulation: true,
      requiresSeismicShutoff: true,
      maxBTUCapacity: 5000000,
      allowedPressures: ['2 psi', '5 psi', '10 psi', '60 psi']
    },
    documentRequirements: {
      required: ['site-plan', 'gas-plan', 'building-permit', 'pressure-regulation-plan'],
      optional: ['survey', 'emergency-plan'],
      gasSpecific: ['appliance-schedule', 'gas-load-calculation', 'industrial-meter-plan', 'safety-shutoff-plan']
    }
  },
  // Combined service types
  'combined-residential': {
    id: 'combined-residential',
    name: 'Combined Residential Electric & Gas',
    requiresLoadCalculation: true,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresGasRequirements: true,
    requiresApplianceLoad: true,
    requiresGasMetering: true,
    requiresNonResidentialSpaces: false,
    requiresZeroLotLine: false,
    maxServiceSize: ['100A', '200A'],
    allowedVoltages: ['120/240V'],
    specialRequirements: ['Underground Service', 'Overhead Service', 'Generator Ready', 'Gas Line Size', 'Earthquake Shutoff Valve'],
    gasSpecific: {
      requiresBTUCalculation: true,
      requiresPressureRegulation: true,
      requiresSeismicShutoff: true,
      maxBTUCapacity: 200000,
      allowedPressures: ['0.5 psi', '2 psi']
    },
    documentRequirements: {
      required: ['site-plan', 'electrical-plan', 'gas-plan'],
      optional: ['building-permit', 'survey'],
      gasSpecific: ['appliance-schedule', 'gas-load-calculation']
    }
  },
  // Green Energy service types
  'EV-charger': {
    id: 'EV-charger',
    name: 'EV Charger Station Installation',
    requiresLoadCalculation: true,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresEVChargerDetails: true,
    maxServiceSize: ['50A', '100A'],
    allowedVoltages: ['120V', '240V'],
    chargerLevels: ['Level 1', 'Level 2'],
    specialRequirements: ['Panel Upgrade Assessment', 'Dedicated Circuit', 'PSE Flex EV Enrollment'],
    rebates: { standard: 300, incomeQualifying: 1000 },
    documentRequirements: {
      required: ['site-plan', 'electrical-plan'],
      optional: ['panel-photo', 'charger-specs']
    }
  },
  'solar-install': {
    id: 'solar-install',
    name: 'Solar Panel Installation',
    requiresLoadCalculation: false,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresSolarDetails: true,
    requiresInterconnection: true,
    maxServiceSize: [],
    allowedVoltages: [],
    maxSystemSize: '100kW',
    interconnectionSteps: ['Application', 'Approval to Construct', 'Installation', 'Notice of Completion', 'Testing', 'Approval to Energize'],
    specialRequirements: ['Net Metering Enrollment', 'Interconnection Application'],
    documentRequirements: {
      required: ['site-plan', 'electrical-plan', 'interconnection-application'],
      optional: ['structural-assessment', 'shading-analysis']
    }
  },
  'battery-storage': {
    id: 'battery-storage',
    name: 'Battery Storage Installation',
    requiresLoadCalculation: false,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresBatteryDetails: true,
    maxServiceSize: [],
    allowedVoltages: [],
    specialRequirements: ['Battery Installation Guidelines', 'PSE Notification Form'],
    documentRequirements: {
      required: ['site-plan', 'battery-specs'],
      optional: ['electrical-plan']
    }
  },
  'solar-battery': {
    id: 'solar-battery',
    name: 'Solar + Battery Combined Installation',
    requiresLoadCalculation: false,
    requiresTemporaryPower: false,
    requiresInspection: true,
    requiresSolarDetails: true,
    requiresBatteryDetails: true,
    requiresInterconnection: true,
    maxServiceSize: [],
    allowedVoltages: [],
    maxSystemSize: '100kW',
    interconnectionSteps: ['Application', 'Approval to Construct', 'Installation', 'Notice of Completion', 'Testing', 'Approval to Energize'],
    specialRequirements: ['Net Metering Enrollment', 'Interconnection Application', 'Battery Notification'],
    documentRequirements: {
      required: ['site-plan', 'electrical-plan', 'interconnection-application', 'battery-specs'],
      optional: ['structural-assessment', 'shading-analysis']
    }
  }
};

export const getServiceTypeConfig = (serviceTypeId: string): ServiceTypeConfig | null => {
  return serviceTypeConfigs[serviceTypeId] || null;
};

export const shouldShowStep = (stepName: string, serviceTypeId: string): boolean => {
  const config = getServiceTypeConfig(serviceTypeId);
  if (!config) return true;

  switch (stepName) {
    case 'loadCalculation':
      return config.requiresLoadCalculation;
    case 'temporaryPower':
      return config.requiresTemporaryPower;
    case 'inspection':
      return config.requiresInspection;
    case 'gasRequirements':
      return config.requiresGasRequirements || false;
    case 'applianceLoad':
      return config.requiresApplianceLoad || false;
    case 'gasMetering':
      return config.requiresGasMetering || false;
    case 'nonResidentialSpaces':
      return config.requiresNonResidentialSpaces || false;
    case 'zeroLotLine':
      return config.requiresZeroLotLine || false;
    case 'evChargerDetails':
      return config.requiresEVChargerDetails || false;
    case 'solarDetails':
      return config.requiresSolarDetails || false;
    case 'batteryDetails':
      return config.requiresBatteryDetails || false;
    case 'interconnection':
      return config.requiresInterconnection || false;
    default:
      return true;
  }
};

export const getGasServiceConfig = (serviceTypeId: string) => {
  const config = getServiceTypeConfig(serviceTypeId);
  return config?.gasSpecific || null;
};

export const getDocumentRequirements = (serviceTypeId: string) => {
  const config = getServiceTypeConfig(serviceTypeId);
  return config?.documentRequirements || null;
};
