export type StatusType = 
  | 'available'
  | 'busy'
  | 'focus'
  | 'meeting'
  | 'dnd'
  | 'offline'
  | 'emergency';

export type PriorityLevel = 'normal' | 'critical';

export interface Person {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  phone?: string;
  email?: string;
  bio?: string;
  status: StatusType;
  statusReason?: string;
  lastUpdated: Date;
  priorityLevel: PriorityLevel;
  availabilityWindow?: {
    start: string;
    end: string;
  };
  tags: string[];
}

export interface StatusConfig {
  type: StatusType;
  label: string;
  description: string;
  color: string;
  canContact: boolean;
}

export const STATUS_CONFIG: Record<StatusType, StatusConfig> = {
  available: {
    type: 'available',
    label: 'Available',
    description: 'Ready to connect',
    color: 'status-available',
    canContact: true,
  },
  busy: {
    type: 'busy',
    label: 'Busy',
    description: 'Working on something',
    color: 'status-busy',
    canContact: false,
  },
  focus: {
    type: 'focus',
    label: 'Focus Mode',
    description: 'Deep work session',
    color: 'status-focus',
    canContact: false,
  },
  meeting: {
    type: 'meeting',
    label: 'In Meeting',
    description: 'Currently in a meeting',
    color: 'status-meeting',
    canContact: false,
  },
  dnd: {
    type: 'dnd',
    label: 'Do Not Disturb',
    description: 'No interruptions',
    color: 'status-dnd',
    canContact: false,
  },
  offline: {
    type: 'offline',
    label: 'Offline',
    description: 'Not available',
    color: 'status-offline',
    canContact: false,
  },
  emergency: {
    type: 'emergency',
    label: 'Emergency Only',
    description: 'Contact only for emergencies',
    color: 'status-emergency',
    canContact: true,
  },
};
