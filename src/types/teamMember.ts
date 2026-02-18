
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  avatar?: string;
  status: 'online' | 'offline' | 'busy';
  workingHours: string;
  projects: string[];
  expertise?: string[];
  responsibilities?: string[];
  territory?: string;
  lastSeen?: string;
  emergencyContact?: boolean;
  preferredContactMethod?: 'email' | 'phone' | 'message';
}

export interface TeamSection {
  id: string;
  title: string;
  members: TeamMember[];
  color: string;
  icon: string;
}
