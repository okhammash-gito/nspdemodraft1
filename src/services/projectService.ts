
// Project data service - This would connect to an API in a real app
import { Project } from '@/types/project';

export const getProjectDetails = (projectId: string): Project | null => {
  const projects: Project[] = [
    {
      id: "PRJ-2025-001",
      name: "Lakeside Heights Development",
      type: "100E", // Single-Family Residential Electric
      address: "1234 Lakeside Dr, Seattle, WA 98101",
      status: "Action Needed",
      serviceType: "Underground",
      lastUpdated: "2025-05-19",
      nextAction: "Submit Site Plan",
      progress: 15,
      currentStage: "Application Submitted",
      alert: true,
      alertMessage: "Document Required: Site Plan",
      assignedPM: {
        pse: "Sarah Johnson",
        builder: "Mike Thomas"
      },
      submissionDate: "2025-05-15",
      panelSize: "200A",
      tempPowerNeeded: "Yes",
      permitNumber: "ELEC-2025-0789",
      permitStatus: "Active",
      permitExpiration: "2025-11-15",
      inspectionSchedule: null,
      contacts: [
        {
          id: "contact-1",
          name: "Mike Thomas",
          email: "mike.thomas@lakesidebuilders.com",
          phone: "(206) 555-0123",
          role: "Project Manager",
          company: "Lakeside Builders LLC",
          isEmergencyContact: true
        },
        {
          id: "contact-2", 
          name: "Jennifer Hayes",
          email: "jennifer.hayes@lakesidebuilders.com",
          phone: "(206) 555-0124",
          role: "Site Supervisor",
          company: "Lakeside Builders LLC"
        }
      ],
      builderProjectManager: {
        id: "pm-1",
        name: "Mike Thomas",
        email: "mike.thomas@lakesidebuilders.com",
        phone: "(206) 555-0123",
        company: "Lakeside Builders LLC",
        territory: "Seattle Metro",
        experience: "8 years"
      },
      pseProjectManager: {
        id: "pse-pm-1",
        name: "Sarah Johnson",
        email: "sarah.johnson@pse.com",
        phone: "(425) 555-0201",
        company: "Puget Sound Energy",
        territory: "Seattle North"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "PSE Intake Review", completed: false, current: true },
        { name: "Engineering/Design Review", completed: false, current: false },
        { name: "Permits & Site Readiness", completed: false, current: false },
        { name: "Inspection", completed: false, current: false },
        { name: "Scheduled for Construction", completed: false, current: false },
        { name: "Service Installed", completed: false, current: false },
        { name: "Service Energized", completed: false, current: false },
        { name: "Project Closed", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-05-15", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Proof of Ownership", uploaded: "2025-05-15", type: "PDF", status: "Approved" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Missing", required: true },
        { name: "Electrical Permit", status: "Pending", required: true },
        { name: "Signature Authorization", status: "Missing", required: true }
      ],
      timeline: [
        { date: "2025-05-15", time: "9:30 AM", event: "Application submitted", user: "Mike Thomas" },
        { date: "2025-05-16", time: "11:15 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-17", time: "2:45 PM", event: "Initial review started", user: "Sarah Johnson" },
        { date: "2025-05-19", time: "10:20 AM", event: "Site plan requested", user: "Sarah Johnson" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-19",
          time: "10:20 AM",
          sender: "Sarah Johnson",
          role: "PSE Project Manager",
          message: "Hello Mike, we need the site plan to proceed with the engineering review. Please upload it at your earliest convenience.",
          category: "Site issues"
        },
        {
          id: "msg-2", 
          date: "2025-05-19",
          time: "11:45 AM",
          sender: "Mike Thomas",
          role: "Builder PM",
          message: "Hi Sarah, I'll get that to you by tomorrow. Is there a specific format you need?",
          category: "Site issues"
        },
        {
          id: "msg-3",
          date: "2025-05-19", 
          time: "1:30 PM",
          sender: "Sarah Johnson",
          role: "PSE Project Manager",
          message: "PDF or CAD would be fine. Please ensure it shows the proposed meter location and utility path.",
          category: "Site issues"
        }
      ],
      billing: {
        constructionContact: "Lakeside Heights LLC",
        ongoingBillingInfo: "Property Management Co.",
        estimateAvailable: false,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-05-15" },
          { name: "ROW Agreement", signed: false, date: null }
        ]
      }
    },
    {
      id: "PRJ-2025-002",
      name: "Westlake Residences",
      type: "400E", // Multi-Family Residential Electric
      address: "567 Westlake Ave, Bellevue, WA 98004",
      status: "On Track",
      serviceType: "Underground",
      lastUpdated: "2025-05-18",
      nextAction: "Engineering Review in Progress",
      progress: 35,
      currentStage: "Engineering/Design Review",
      alert: false,
      assignedPM: {
        pse: "James Wilson",
        builder: "Lisa Rodriguez"
      },
      submissionDate: "2025-05-10",
      panelSize: "400A",
      tempPowerNeeded: "Yes",
      permitNumber: "ELEC-2025-0745",
      permitStatus: "Active",
      permitExpiration: "2025-11-10",
      inspectionSchedule: { date: "2025-05-25", time: "9:00 AM" },
      contacts: [
        {
          id: "contact-3",
          name: "Lisa Rodriguez",
          email: "lisa.rodriguez@westlakedev.com",
          phone: "(425) 555-0156",
          role: "Project Manager",
          company: "Westlake Development Corp",
          isEmergencyContact: true
        },
        {
          id: "contact-4",
          name: "David Chen",
          email: "david.chen@westlakedev.com", 
          phone: "(425) 555-0157",
          role: "Site Supervisor",
          company: "Westlake Development Corp"
        },
        {
          id: "contact-5",
          name: "Maria Santos",
          email: "maria.santos@westlakedev.com",
          phone: "(425) 555-0158",
          role: "Billing Contact",
          company: "Westlake Development Corp"
        }
      ],
      builderProjectManager: {
        id: "pm-2",
        name: "Lisa Rodriguez",
        email: "lisa.rodriguez@westlakedev.com",
        phone: "(425) 555-0156",
        company: "Westlake Development Corp",
        territory: "Eastside",
        experience: "12 years"
      },
      pseProjectManager: {
        id: "pse-pm-2",
        name: "James Wilson",
        email: "james.wilson@pse.com",
        phone: "(425) 555-0202",
        company: "Puget Sound Energy",
        territory: "Bellevue"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "PSE Intake Review", completed: true, current: false },
        { name: "Engineering/Design Review", completed: false, current: true },
        { name: "Permits & Site Readiness", completed: false, current: false },
        { name: "Inspection", completed: false, current: false },
        { name: "Scheduled for Construction", completed: false, current: false },
        { name: "Service Installed", completed: false, current: false },
        { name: "Service Energized", completed: false, current: false },
        { name: "Project Closed", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-05-10", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-05-10", type: "CAD", status: "Approved" },
        { id: "doc-3", name: "Load Calculations", uploaded: "2025-05-12", type: "XLS", status: "Approved" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Approved", required: true },
        { name: "Electrical Permit", status: "Approved", required: true },
        { name: "Signature Authorization", status: "Approved", required: true }
      ],
      timeline: [
        { date: "2025-05-10", time: "10:20 AM", event: "Application submitted", user: "Lisa Rodriguez" },
        { date: "2025-05-10", time: "2:15 PM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-11", time: "9:30 AM", event: "Initial review started", user: "James Wilson" },
        { date: "2025-05-12", time: "11:45 AM", event: "Intake review completed", user: "James Wilson" },
        { date: "2025-05-15", time: "3:20 PM", event: "Engineering design started", user: "PSE Engineering" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-12", 
          time: "11:45 AM",
          sender: "James Wilson",
          role: "PSE Project Manager",
          message: "Hello Lisa, your application looks complete. We're moving to the engineering design phase now.",
          category: "Status update"
        },
        {
          id: "msg-2",
          date: "2025-05-13",
          time: "9:15 AM",
          sender: "Lisa Rodriguez",
          role: "Builder PM",
          message: "Thank you James. What's the estimated timeline for the design phase?",
          category: "Status update"
        },
        {
          id: "msg-3",
          date: "2025-05-13",
          time: "10:30 AM",
          sender: "James Wilson",
          role: "PSE Project Manager",
          message: "Design typically takes 2-3 weeks. We've scheduled the inspection for May 25th.",
          category: "Status update"
        }
      ],
      billing: {
        constructionContact: "Westlake Development Corp",
        ongoingBillingInfo: "Westlake HOA",
        estimateAvailable: true,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-05-10" },
          { name: "ROW Agreement", signed: true, date: "2025-05-10" }
        ]
      }
    },
    {
      id: "PRJ-2025-003",
      name: "Cascade View Homes",
      type: "100E+100G", // Single-Family Residential Electric + Gas
      address: "890 Mountain View Rd, Issaquah, WA 98027",
      status: "Delayed",
      serviceType: "Overhead",
      lastUpdated: "2025-05-17",
      nextAction: "Permit Approval Pending",
      progress: 60,
      currentStage: "Permits & Site Readiness",
      alert: true,
      alertMessage: "Permit Expiring in 5 Days",
      assignedPM: {
        pse: "Robert Chen",
        builder: "Amanda Parker"
      },
      submissionDate: "2025-04-28",
      panelSize: "200A",
      tempPowerNeeded: "No",
      permitNumber: "ELEC-2025-0632",
      permitStatus: "Expiring Soon",
      permitExpiration: "2025-05-28",
      inspectionSchedule: null,
      contacts: [
        {
          id: "contact-6",
          name: "Amanda Parker",
          email: "amanda.parker@cascadebuilders.com",
          phone: "(425) 555-0189",
          role: "Project Manager",
          company: "Cascade Builders LLC",
          isEmergencyContact: true
        },
        {
          id: "contact-7",
          name: "Tom Wilson",
          email: "tom.wilson@cascadebuilders.com",
          phone: "(425) 555-0190",
          role: "Site Supervisor",
          company: "Cascade Builders LLC"
        }
      ],
      builderProjectManager: {
        id: "pm-3",
        name: "Amanda Parker",
        email: "amanda.parker@cascadebuilders.com",
        phone: "(425) 555-0189",
        company: "Cascade Builders LLC",
        territory: "South King County",
        experience: "6 years"
      },
      pseProjectManager: {
        id: "pse-pm-3",
        name: "Robert Chen",
        email: "robert.chen@pse.com",
        phone: "(425) 555-0203",
        company: "Puget Sound Energy",
        territory: "Issaquah"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "PSE Intake Review", completed: true, current: false },
        { name: "Engineering/Design Review", completed: true, current: false },
        { name: "Permits & Site Readiness", completed: false, current: true },
        { name: "Inspection", completed: false, current: false },
        { name: "Scheduled for Construction", completed: false, current: false },
        { name: "Service Installed", completed: false, current: false },
        { name: "Service Energized", completed: false, current: false },
        { name: "Project Closed", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-04-28", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-04-28", type: "CAD", status: "Approved" },
        { id: "doc-3", name: "Load Calculations", uploaded: "2025-04-30", type: "XLS", status: "Approved" },
        { id: "doc-4", name: "Permit Application", uploaded: "2025-05-05", type: "PDF", status: "Pending" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Approved", required: true },
        { name: "Electrical Permit", status: "Expiring", required: true },
        { name: "Signature Authorization", status: "Approved", required: true }
      ],
      timeline: [
        { date: "2025-04-28", time: "8:45 AM", event: "Application submitted", user: "Amanda Parker" },
        { date: "2025-04-28", time: "11:30 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-04-29", time: "2:15 PM", event: "Initial review started", user: "Robert Chen" },
        { date: "2025-05-05", time: "9:30 AM", event: "Intake review completed", user: "Robert Chen" },
        { date: "2025-05-10", time: "3:45 PM", event: "Engineering design completed", user: "PSE Engineering" },
        { date: "2025-05-17", time: "10:15 AM", event: "Permit expiration warning", user: "PSE System" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-10",
          time: "3:45 PM",
          sender: "Robert Chen",
          role: "PSE Project Manager",
          message: "Amanda, the engineering design is complete. We're waiting for the final permit approval.",
          category: "Status update"
        },
        {
          id: "msg-2",
          date: "2025-05-11",
          time: "9:20 AM",
          sender: "Amanda Parker",
          role: "Builder PM",
          message: "Thanks Robert. I'm following up with the city on the permit status.",
          category: "Status update"
        },
        {
          id: "msg-3",
          date: "2025-05-17",
          time: "10:15 AM",
          sender: "PSE System",
          role: "Automated Alert",
          message: "ALERT: The permit for this project will expire in 5 days. Please renew or provide updated permit information.",
          category: "Alert"
        },
        {
          id: "msg-4",
          date: "2025-05-17",
          time: "11:30 AM",
          sender: "Amanda Parker",
          role: "Builder PM",
          message: "I've submitted the permit renewal. Should have the updated permit by early next week.",
          category: "Alert"
        }
      ],
      billing: {
        constructionContact: "Cascade Builders LLC",
        ongoingBillingInfo: "Homeowner",
        estimateAvailable: true,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-04-28" },
          { name: "ROW Agreement", signed: true, date: "2025-04-28" }
        ]
      }
    },
    {
      id: "PRJ-2025-004",
      name: "Evergreen Heights Apartments",
      type: "400G", // Multi-Family Residential Gas
      address: "456 Evergreen Terrace, Olympia, WA 98502",
      status: "In Review",
      serviceType: "Underground",
      lastUpdated: "2025-05-22",
      nextAction: "Load Sheet Approval Required",
      progress: 25,
      currentStage: "Engineering Review",
      alert: true,
      alertMessage: "Load Sheet Requires Update - BTU Calculations Incomplete",
      assignedPM: {
        pse: "Daniel Anderson",
        builder: "Karen Williams"
      },
      submissionDate: "2025-05-05",
      panelSize: "N/A", // Not applicable for gas project
      tempPowerNeeded: "N/A",
      permitNumber: "GAS-2025-0456",
      permitStatus: "Active",
      permitExpiration: "2025-11-05",
      inspectionSchedule: null,
      siteOwner: "Evergreen Development LLC",
      numberOfBuildings: 3,
      totalUnits: 42,
      totalMeters: 42,
      contacts: [
        {
          id: "contact-8",
          name: "Karen Williams",
          email: "karen.williams@evergreendev.com",
          phone: "(360) 555-0234",
          role: "Project Manager",
          company: "Evergreen Development LLC",
          isEmergencyContact: true
        },
        {
          id: "contact-9",
          name: "Steven Martinez",
          email: "steven.martinez@evergreendev.com",
          phone: "(360) 555-0235",
          role: "Site Supervisor",
          company: "Evergreen Development LLC"
        },
        {
          id: "contact-10",
          name: "Angela Davis",
          email: "angela.davis@evergreendev.com",
          phone: "(360) 555-0236",
          role: "Billing Contact",
          company: "Evergreen Development LLC"
        }
      ],
      builderProjectManager: {
        id: "pm-4",
        name: "Karen Williams",
        email: "karen.williams@evergreendev.com",
        phone: "(360) 555-0234",
        company: "Evergreen Development LLC",
        territory: "Thurston County",
        experience: "10 years"
      },
      pseProjectManager: {
        id: "pse-pm-4",
        name: "Daniel Anderson",
        email: "daniel.anderson@pse.com",
        phone: "(425) 555-0204",
        company: "Puget Sound Energy",
        territory: "South Sound"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "PSE Intake Review", completed: true, current: false },
        { name: "Engineering Review", completed: false, current: true },
        { name: "Load Sheet Approved", completed: false, current: false },
        { name: "Metering Strategy Confirmed", completed: false, current: false },
        { name: "Site Plan Validated", completed: false, current: false },
        { name: "Permit & Inspection", completed: false, current: false },
        { name: "Gas Service Scheduled", completed: false, current: false },
        { name: "Service Activated", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-05-05", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-05-05", type: "DWG", status: "Under Review" },
        { id: "doc-3", name: "Load Calculation Sheet", uploaded: "2025-05-10", type: "XLS", status: "Needs Update" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Under Review", required: true },
        { name: "Load Calculation Sheet", status: "Needs Update", required: true },
        { name: "Equipment Worksheet", status: "Missing", required: true },
        { name: "Trenching Agreement", status: "Pending", required: true }
      ],
      timeline: [
        { date: "2025-05-05", time: "11:20 AM", event: "Application submitted", user: "Karen Williams" },
        { date: "2025-05-06", time: "9:45 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-07", time: "2:30 PM", event: "Initial review started", user: "Daniel Anderson" },
        { date: "2025-05-10", time: "10:45 AM", event: "Load sheet submitted", user: "Karen Williams" },
        { date: "2025-05-15", time: "3:15 PM", event: "Engineering review started", user: "PSE Engineering" },
        { date: "2025-05-22", time: "11:30 AM", event: "Load sheet update requested", user: "Daniel Anderson" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-15", 
          time: "3:15 PM",
          sender: "Daniel Anderson",
          role: "PSE Project Manager",
          message: "The engineering team has started reviewing your project. We'll need more details on the BTU calculations for each unit type.",
          category: "Engineering"
        },
        {
          id: "msg-2",
          date: "2025-05-16",
          time: "9:30 AM",
          sender: "Karen Williams",
          role: "Builder PM",
          message: "Thanks Daniel. We're finalizing those calculations and will have them to you by tomorrow.",
          category: "Engineering"
        },
        {
          id: "msg-3",
          date: "2025-05-22",
          time: "11:30 AM",
          sender: "Daniel Anderson",
          role: "PSE Project Manager",
          message: "We've reviewed the load sheet and found some discrepancies in the BTU calculations for Building 2. Can you please update and resubmit?",
          category: "Engineering"
        }
      ],
      billing: {
        constructionContact: "Evergreen Development LLC",
        ongoingBillingInfo: "Evergreen Heights Property Management",
        estimateAvailable: false,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-05-05" },
          { name: "Trenching Agreement", signed: false, date: null }
        ]
      },
      buildings: [
        {
          id: "bldg-1",
          number: "Building 1",
          address: "456 Evergreen Terrace",
          unitCount: 16,
          meterCount: 16,
          totalBTU: 800000,
          deliveryPressure: "2 PSI",
          units: [
            {
              id: "unit-1-101",
              number: "101",
              type: "Apartment",
              gasLoads: [
                { type: "Heating", btu: 30000 },
                { type: "Water Heater", btu: 20000 }
              ],
              btu: 50000
            },
            {
              id: "unit-1-102",
              number: "102",
              type: "Apartment",
              gasLoads: [
                { type: "Heating", btu: 30000 },
                { type: "Water Heater", btu: 20000 }
              ],
              btu: 50000
            }
            // Additional units would be here in real data
          ]
        },
        {
          id: "bldg-2",
          number: "Building 2",
          address: "458 Evergreen Terrace",
          unitCount: 12,
          meterCount: 12,
          totalBTU: 720000,
          deliveryPressure: "2 PSI",
          units: [
            {
              id: "unit-2-101",
              number: "101",
              type: "Apartment",
              gasLoads: [
                { type: "Heating", btu: 35000 },
                { type: "Water Heater", btu: 20000 },
                { type: "Range", btu: 15000 }
              ],
              btu: 70000
            },
            {
              id: "unit-2-102",
              number: "102",
              type: "Apartment",
              gasLoads: [
                { type: "Heating", btu: 35000 },
                { type: "Water Heater", btu: 20000 },
                { type: "Range", btu: 15000 }
              ],
              btu: 70000
            }
            // Additional units would be here in real data
          ]
        },
        {
          id: "bldg-3",
          number: "Building 3",
          address: "460 Evergreen Terrace",
          unitCount: 14,
          meterCount: 14,
          totalBTU: 840000,
          deliveryPressure: "2 PSI",
          units: [
            {
              id: "unit-3-101",
              number: "101",
              type: "Apartment",
              gasLoads: [
                { type: "Heating", btu: 35000 },
                { type: "Water Heater", btu: 20000 },
                { type: "Range", btu: 15000 }
              ],
              btu: 70000
            }
            // Additional units would be here in real data
          ]
        }
      ],
      trenchingDetails: {
        type: "Customer",
        mapUploaded: false,
        meteringPreference: "Exterior",
        hasGasManifold: true,
        gasManifoldDetails: "One manifold per building, located in utility room"
      },
      relocationRequest: {
        required: false,
        siteMapUploaded: false
      }
    },
    // Green Energy Projects
    {
      id: "PRJ-2025-005",
      name: "SunRise Solar Installation",
      type: "solar-install",
      address: "2345 Sunshine Blvd, Kirkland, WA 98033",
      status: "On Track",
      serviceType: "Grid-Tied",
      lastUpdated: "2025-05-20",
      nextAction: "Interconnection Agreement Review",
      progress: 45,
      currentStage: "Interconnection Agreement",
      alert: false,
      assignedPM: {
        pse: "Michelle Torres",
        builder: "Ryan Cooper"
      },
      submissionDate: "2025-05-01",
      panelSize: "N/A",
      tempPowerNeeded: "No",
      permitNumber: "SOL-2025-0123",
      permitStatus: "Active",
      permitExpiration: "2025-11-01",
      inspectionSchedule: { date: "2025-05-28", time: "10:00 AM" },
      contacts: [
        {
          id: "contact-11",
          name: "Ryan Cooper",
          email: "ryan.cooper@sunriseinstall.com",
          phone: "(425) 555-0301",
          role: "Project Manager",
          company: "SunRise Solar LLC",
          isEmergencyContact: true
        },
        {
          id: "contact-12",
          name: "Emily Zhang",
          email: "emily.zhang@sunriseinstall.com",
          phone: "(425) 555-0302",
          role: "Installation Lead",
          company: "SunRise Solar LLC"
        }
      ],
      builderProjectManager: {
        id: "pm-5",
        name: "Ryan Cooper",
        email: "ryan.cooper@sunriseinstall.com",
        phone: "(425) 555-0301",
        company: "SunRise Solar LLC",
        territory: "King County",
        experience: "7 years"
      },
      pseProjectManager: {
        id: "pse-pm-5",
        name: "Michelle Torres",
        email: "michelle.torres@pse.com",
        phone: "(425) 555-0205",
        company: "Puget Sound Energy",
        territory: "Eastside Green Energy"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "Permit Review", completed: true, current: false },
        { name: "Interconnection Agreement", completed: false, current: true },
        { name: "Installation", completed: false, current: false },
        { name: "Inspection", completed: false, current: false },
        { name: "Permission to Operate", completed: false, current: false },
        { name: "System Energized", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-05-01", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-05-01", type: "PDF", status: "Approved" },
        { id: "doc-3", name: "Equipment Specifications", uploaded: "2025-05-05", type: "PDF", status: "Approved" },
        { id: "doc-4", name: "Interconnection Application", uploaded: "2025-05-10", type: "PDF", status: "Under Review" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Approved", required: true },
        { name: "Equipment Specifications", status: "Approved", required: true },
        { name: "Interconnection Agreement", status: "Pending Signature", required: true },
        { name: "Electrical Permit", status: "Approved", required: true }
      ],
      timeline: [
        { date: "2025-05-01", time: "9:00 AM", event: "Application submitted", user: "Ryan Cooper" },
        { date: "2025-05-02", time: "10:30 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-05", time: "2:00 PM", event: "Permit approved", user: "City of Kirkland" },
        { date: "2025-05-10", time: "11:00 AM", event: "Interconnection application submitted", user: "Ryan Cooper" },
        { date: "2025-05-20", time: "3:30 PM", event: "Interconnection agreement sent for review", user: "Michelle Torres" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-10",
          time: "11:00 AM",
          sender: "Michelle Torres",
          role: "PSE Project Manager",
          message: "Hello Ryan, we've received your interconnection application. We'll review and send the agreement within 5 business days.",
          category: "Status update"
        },
        {
          id: "msg-2",
          date: "2025-05-20",
          time: "3:30 PM",
          sender: "Michelle Torres",
          role: "PSE Project Manager",
          message: "The interconnection agreement is ready for your review and signature. Please check the attached document.",
          category: "Status update"
        }
      ],
      billing: {
        constructionContact: "SunRise Solar LLC",
        ongoingBillingInfo: "Net Metering - Homeowner Account",
        estimateAvailable: true,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-05-01" },
          { name: "Interconnection Agreement", signed: false, date: null }
        ]
      },
      // Solar-specific fields
      solarSystemSize: "8.5 kW",
      panelCount: 20,
      inverterType: "String Inverter - Enphase IQ8+",
      annualProductionEstimate: "10,200 kWh",
      rebateAmount: "$2,000",
      netMeteringEligible: true
    },
    {
      id: "PRJ-2025-006",
      name: "GreenCharge EV Station",
      type: "EV-charger",
      address: "789 Electric Ave, Redmond, WA 98052",
      status: "Action Needed",
      serviceType: "Commercial",
      lastUpdated: "2025-05-21",
      nextAction: "Submit Electrical Load Study",
      progress: 20,
      currentStage: "Engineering Review",
      alert: true,
      alertMessage: "Load Study Required for Permit",
      assignedPM: {
        pse: "Kevin Park",
        builder: "Jessica Lee"
      },
      submissionDate: "2025-05-12",
      panelSize: "400A",
      tempPowerNeeded: "No",
      permitNumber: "EVC-2025-0089",
      permitStatus: "Pending",
      permitExpiration: "2025-11-12",
      inspectionSchedule: null,
      contacts: [
        {
          id: "contact-13",
          name: "Jessica Lee",
          email: "jessica.lee@greencharge.com",
          phone: "(425) 555-0401",
          role: "Project Manager",
          company: "GreenCharge Solutions",
          isEmergencyContact: true
        },
        {
          id: "contact-14",
          name: "Marcus Johnson",
          email: "marcus.johnson@greencharge.com",
          phone: "(425) 555-0402",
          role: "Electrical Engineer",
          company: "GreenCharge Solutions"
        }
      ],
      builderProjectManager: {
        id: "pm-6",
        name: "Jessica Lee",
        email: "jessica.lee@greencharge.com",
        phone: "(425) 555-0401",
        company: "GreenCharge Solutions",
        territory: "Eastside",
        experience: "5 years"
      },
      pseProjectManager: {
        id: "pse-pm-6",
        name: "Kevin Park",
        email: "kevin.park@pse.com",
        phone: "(425) 555-0206",
        company: "Puget Sound Energy",
        territory: "Commercial EV"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "Engineering Review", completed: false, current: true },
        { name: "Permit Approval", completed: false, current: false },
        { name: "Equipment Procurement", completed: false, current: false },
        { name: "Installation", completed: false, current: false },
        { name: "Inspection", completed: false, current: false },
        { name: "Service Activated", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-05-12", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-05-12", type: "PDF", status: "Approved" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Approved", required: true },
        { name: "Electrical Load Study", status: "Missing", required: true },
        { name: "Equipment Specifications", status: "Pending", required: true },
        { name: "Electrical Permit", status: "Pending", required: true }
      ],
      timeline: [
        { date: "2025-05-12", time: "10:00 AM", event: "Application submitted", user: "Jessica Lee" },
        { date: "2025-05-13", time: "9:00 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-15", time: "2:00 PM", event: "Engineering review started", user: "Kevin Park" },
        { date: "2025-05-21", time: "11:00 AM", event: "Load study requested", user: "Kevin Park" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-21",
          time: "11:00 AM",
          sender: "Kevin Park",
          role: "PSE Project Manager",
          message: "Hi Jessica, we need an electrical load study to proceed with the engineering review. This is required to ensure the existing infrastructure can support the EV chargers.",
          category: "Document request"
        },
        {
          id: "msg-2",
          date: "2025-05-21",
          time: "2:30 PM",
          sender: "Jessica Lee",
          role: "Builder PM",
          message: "Thanks Kevin. Our electrical engineer is working on the load study. We should have it ready by next week.",
          category: "Document request"
        }
      ],
      billing: {
        constructionContact: "GreenCharge Solutions",
        ongoingBillingInfo: "Commercial Account - TBD",
        estimateAvailable: false,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-05-12" },
          { name: "Construction Agreement", signed: false, date: null }
        ]
      },
      // EV Charger-specific fields
      chargerCount: 8,
      chargerType: "Level 2 - 240V",
      totalLoad: "150 kW",
      chargerMake: "ChargePoint",
      chargerModel: "CT4000",
      rebateEligible: true,
      estimatedRebate: "$4,000"
    },
    {
      id: "PRJ-2025-007",
      name: "PowerVault Battery System",
      type: "battery-storage",
      address: "456 Energy Way, Tacoma, WA 98402",
      status: "On Track",
      serviceType: "Residential",
      lastUpdated: "2025-05-19",
      nextAction: "Site Inspection Scheduled",
      progress: 60,
      currentStage: "Inspection",
      alert: false,
      assignedPM: {
        pse: "Sarah Mitchell",
        builder: "David Brown"
      },
      submissionDate: "2025-04-25",
      panelSize: "200A",
      tempPowerNeeded: "No",
      permitNumber: "BAT-2025-0067",
      permitStatus: "Active",
      permitExpiration: "2025-10-25",
      inspectionSchedule: { date: "2025-05-25", time: "2:00 PM" },
      contacts: [
        {
          id: "contact-15",
          name: "David Brown",
          email: "david.brown@powervault.com",
          phone: "(253) 555-0501",
          role: "Project Manager",
          company: "PowerVault Energy",
          isEmergencyContact: true
        },
        {
          id: "contact-16",
          name: "Lisa Chen",
          email: "lisa.chen@powervault.com",
          phone: "(253) 555-0502",
          role: "Installation Technician",
          company: "PowerVault Energy"
        }
      ],
      builderProjectManager: {
        id: "pm-7",
        name: "David Brown",
        email: "david.brown@powervault.com",
        phone: "(253) 555-0501",
        company: "PowerVault Energy",
        territory: "Pierce County",
        experience: "9 years"
      },
      pseProjectManager: {
        id: "pse-pm-7",
        name: "Sarah Mitchell",
        email: "sarah.mitchell@pse.com",
        phone: "(425) 555-0207",
        company: "Puget Sound Energy",
        territory: "South Sound Green Energy"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "Permit Review", completed: true, current: false },
        { name: "Equipment Delivery", completed: true, current: false },
        { name: "Installation", completed: true, current: false },
        { name: "Inspection", completed: false, current: true },
        { name: "Interconnection Approval", completed: false, current: false },
        { name: "System Commissioned", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-04-25", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-04-25", type: "PDF", status: "Approved" },
        { id: "doc-3", name: "Equipment Specifications", uploaded: "2025-04-28", type: "PDF", status: "Approved" },
        { id: "doc-4", name: "Electrical Permit", uploaded: "2025-05-02", type: "PDF", status: "Approved" },
        { id: "doc-5", name: "Installation Photos", uploaded: "2025-05-18", type: "ZIP", status: "Approved" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Approved", required: true },
        { name: "Equipment Specifications", status: "Approved", required: true },
        { name: "Electrical Permit", status: "Approved", required: true },
        { name: "Inspection Report", status: "Pending", required: true }
      ],
      timeline: [
        { date: "2025-04-25", time: "8:30 AM", event: "Application submitted", user: "David Brown" },
        { date: "2025-04-26", time: "10:00 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-02", time: "3:00 PM", event: "Permit approved", user: "City of Tacoma" },
        { date: "2025-05-10", time: "9:00 AM", event: "Equipment delivered", user: "David Brown" },
        { date: "2025-05-18", time: "4:00 PM", event: "Installation completed", user: "David Brown" },
        { date: "2025-05-19", time: "11:00 AM", event: "Inspection scheduled", user: "Sarah Mitchell" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-18",
          time: "4:00 PM",
          sender: "David Brown",
          role: "Builder PM",
          message: "Installation is complete. I've uploaded the photos for review. Ready to schedule the inspection.",
          category: "Status update"
        },
        {
          id: "msg-2",
          date: "2025-05-19",
          time: "11:00 AM",
          sender: "Sarah Mitchell",
          role: "PSE Project Manager",
          message: "Great work David! I've scheduled the inspection for May 25th at 2:00 PM. Please ensure someone is on-site.",
          category: "Status update"
        }
      ],
      billing: {
        constructionContact: "PowerVault Energy",
        ongoingBillingInfo: "Homeowner Account",
        estimateAvailable: true,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-04-25" },
          { name: "Interconnection Agreement", signed: true, date: "2025-05-05" }
        ]
      },
      // Battery-specific fields
      batteryCapacity: "13.5 kWh",
      batteryPower: "7 kW",
      batteryManufacturer: "Tesla",
      batteryModel: "Powerwall 2",
      backupCapable: true,
      gridServicesEligible: true,
      estimatedRebate: "$1,500"
    },
    {
      id: "PRJ-2025-008",
      name: "EcoHome Solar + Battery",
      type: "solar-battery",
      address: "123 Green Valley Rd, Sammamish, WA 98074",
      status: "In Review",
      serviceType: "Grid-Tied with Storage",
      lastUpdated: "2025-05-22",
      nextAction: "Rebate Application Processing",
      progress: 30,
      currentStage: "Rebate Review",
      alert: false,
      assignedPM: {
        pse: "Jennifer Adams",
        builder: "Michael Torres"
      },
      submissionDate: "2025-05-08",
      panelSize: "200A",
      tempPowerNeeded: "No",
      permitNumber: "SOL-BAT-2025-0045",
      permitStatus: "Active",
      permitExpiration: "2025-11-08",
      inspectionSchedule: null,
      contacts: [
        {
          id: "contact-17",
          name: "Michael Torres",
          email: "michael.torres@ecohome.com",
          phone: "(425) 555-0601",
          role: "Project Manager",
          company: "EcoHome Energy Solutions",
          isEmergencyContact: true
        },
        {
          id: "contact-18",
          name: "Amanda Wilson",
          email: "amanda.wilson@ecohome.com",
          phone: "(425) 555-0602",
          role: "Solar Design Engineer",
          company: "EcoHome Energy Solutions"
        }
      ],
      builderProjectManager: {
        id: "pm-8",
        name: "Michael Torres",
        email: "michael.torres@ecohome.com",
        phone: "(425) 555-0601",
        company: "EcoHome Energy Solutions",
        territory: "East King County",
        experience: "11 years"
      },
      pseProjectManager: {
        id: "pse-pm-8",
        name: "Jennifer Adams",
        email: "jennifer.adams@pse.com",
        phone: "(425) 555-0208",
        company: "Puget Sound Energy",
        territory: "Green Energy Programs"
      },
      stages: [
        { name: "Application Submitted", completed: true, current: false },
        { name: "Permit Review", completed: true, current: false },
        { name: "Rebate Review", completed: false, current: true },
        { name: "Interconnection Agreement", completed: false, current: false },
        { name: "Installation", completed: false, current: false },
        { name: "Inspection", completed: false, current: false },
        { name: "Permission to Operate", completed: false, current: false },
        { name: "System Commissioned", completed: false, current: false }
      ],
      documents: [
        { id: "doc-1", name: "Application Form", uploaded: "2025-05-08", type: "PDF", status: "Approved" },
        { id: "doc-2", name: "Site Plan", uploaded: "2025-05-08", type: "PDF", status: "Approved" },
        { id: "doc-3", name: "System Design", uploaded: "2025-05-10", type: "PDF", status: "Approved" },
        { id: "doc-4", name: "Rebate Application", uploaded: "2025-05-15", type: "PDF", status: "Under Review" }
      ],
      requiredDocuments: [
        { name: "Site Plan", status: "Approved", required: true },
        { name: "System Design", status: "Approved", required: true },
        { name: "Rebate Application", status: "Under Review", required: true },
        { name: "Interconnection Agreement", status: "Pending", required: true },
        { name: "Electrical Permit", status: "Approved", required: true }
      ],
      timeline: [
        { date: "2025-05-08", time: "10:00 AM", event: "Application submitted", user: "Michael Torres" },
        { date: "2025-05-09", time: "9:30 AM", event: "Application received by PSE", user: "PSE System" },
        { date: "2025-05-12", time: "2:00 PM", event: "Permit approved", user: "City of Sammamish" },
        { date: "2025-05-15", time: "11:30 AM", event: "Rebate application submitted", user: "Michael Torres" },
        { date: "2025-05-22", time: "3:00 PM", event: "Rebate review in progress", user: "Jennifer Adams" }
      ],
      communications: [
        {
          id: "msg-1",
          date: "2025-05-15",
          time: "11:30 AM",
          sender: "Michael Torres",
          role: "Builder PM",
          message: "Hi Jennifer, I've submitted the rebate application for the combined solar and battery system. Let me know if you need any additional documentation.",
          category: "Rebate"
        },
        {
          id: "msg-2",
          date: "2025-05-22",
          time: "3:00 PM",
          sender: "Jennifer Adams",
          role: "PSE Project Manager",
          message: "Thanks Michael. We're reviewing the rebate application now. The combined system qualifies for both the solar and battery rebates - up to $5,000 total. We should have a decision by end of next week.",
          category: "Rebate"
        }
      ],
      billing: {
        constructionContact: "EcoHome Energy Solutions",
        ongoingBillingInfo: "Net Metering - Homeowner Account",
        estimateAvailable: true,
        signatures: [
          { name: "Service Agreement", signed: true, date: "2025-05-08" },
          { name: "Rebate Agreement", signed: false, date: null }
        ]
      },
      // Combined Solar + Battery specific fields
      solarSystemSize: "10 kW",
      panelCount: 24,
      inverterType: "Hybrid Inverter - SolarEdge",
      annualProductionEstimate: "12,000 kWh",
      batteryCapacity: "20 kWh",
      batteryPower: "10 kW",
      batteryManufacturer: "LG",
      batteryModel: "RESU Prime",
      backupCapable: true,
      netMeteringEligible: true,
      combinedRebateAmount: "$5,000"
    }
  ];

  return projects.find(project => project.id === projectId) || null;
};

// Function to get active projects for the dashboard
export const getActiveProjects = () => {
  // Return the same projects that are available in project details
  // In a real app, this would be a separate API call
  const allProjects = [
    {
      id: "PRJ-2025-001",
      name: "Lakeside Heights Development",
      type: "100E",
      address: "1234 Lakeside Dr, Seattle, WA 98101",
      status: "Action Needed",
      lastUpdated: "2025-05-19",
      nextAction: "Submit Site Plan",
      progress: 15,
      alert: true,
      alertMessage: "Document Required: Site Plan"
    },
    {
      id: "PRJ-2025-002", 
      name: "Westlake Residences",
      type: "400E",
      address: "567 Westlake Ave, Bellevue, WA 98004",
      status: "On Track",
      lastUpdated: "2025-05-18",
      nextAction: "Engineering Review in Progress",
      progress: 35,
      alert: false
    },
    {
      id: "PRJ-2025-003",
      name: "Cascade View Homes", 
      type: "100E+100G",
      address: "890 Mountain View Rd, Issaquah, WA 98027",
      status: "Delayed",
      lastUpdated: "2025-05-17",
      nextAction: "Permit Approval Pending",
      progress: 60,
      alert: true,
      alertMessage: "Permit Expiring in 5 Days"
    },
    {
      id: "PRJ-2025-004",
      name: "Evergreen Heights Apartments",
      type: "400G",
      address: "456 Evergreen Terrace, Olympia, WA 98502", 
      status: "In Review",
      lastUpdated: "2025-05-22",
      nextAction: "Load Sheet Approval Required",
      progress: 25,
      alert: true,
      alertMessage: "Load Sheet Requires Update - BTU Calculations Incomplete"
    },
    // Green Energy Projects
    {
      id: "PRJ-2025-005",
      name: "SunRise Solar Installation",
      type: "solar-install",
      address: "2345 Sunshine Blvd, Kirkland, WA 98033",
      status: "On Track",
      lastUpdated: "2025-05-20",
      nextAction: "Interconnection Agreement Review",
      progress: 45,
      alert: false
    },
    {
      id: "PRJ-2025-006",
      name: "GreenCharge EV Station",
      type: "EV-charger",
      address: "789 Electric Ave, Redmond, WA 98052",
      status: "Action Needed",
      lastUpdated: "2025-05-21",
      nextAction: "Submit Electrical Load Study",
      progress: 20,
      alert: true,
      alertMessage: "Load Study Required for Permit"
    },
    {
      id: "PRJ-2025-007",
      name: "PowerVault Battery System",
      type: "battery-storage",
      address: "456 Energy Way, Tacoma, WA 98402",
      status: "On Track",
      lastUpdated: "2025-05-19",
      nextAction: "Site Inspection Scheduled",
      progress: 60,
      alert: false
    },
    {
      id: "PRJ-2025-008",
      name: "EcoHome Solar + Battery",
      type: "solar-battery",
      address: "123 Green Valley Rd, Sammamish, WA 98074",
      status: "In Review",
      lastUpdated: "2025-05-22",
      nextAction: "Rebate Application Processing",
      progress: 30,
      alert: false
    }
  ];

  return allProjects;
};
