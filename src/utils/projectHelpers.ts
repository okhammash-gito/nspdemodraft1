
// Helper functions for project-related data and UI elements

// Message category colors
export const getMessageCategoryColor = (category: string) => {
  switch (category) {
    case 'Site issues': return 'bg-amber-100 text-amber-800';
    case 'Status update': return 'bg-blue-100 text-blue-800';
    case 'Alert': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Document status colors
export const getDocumentStatusColor = (status: string) => {
  switch (status) {
    case 'Approved': return 'bg-green-100 text-green-800';
    case 'Pending': return 'bg-amber-100 text-amber-800';
    case 'Rejected': return 'bg-red-100 text-red-800';
    case 'Missing': return 'bg-red-100 text-red-800';
    case 'Expiring': return 'bg-amber-100 text-amber-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

// Format project type for display
export const formatProjectType = (type: string): string => {
  switch (type) {
    case '100E': return 'Single-Family Residential - Electric';
    case '400E': return 'Multi-Family Residential - Electric';
    case '100G': return 'Single-Family Residential - Gas';
    case '400G': return 'Multi-Family Residential - Gas';
    case '100E+100G': return 'Single-Family Residential - Electric & Gas';
    case '400E+400G': return 'Multi-Family Residential - Electric & Gas';
    default: return type;
  }
};
