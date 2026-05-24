import { Person } from '@/types/presence';

export const mockPeople: Person[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    role: 'Engineering Lead',
    phone: '+1 555-0101',
    email: 'sarah.chen@example.com',
    bio: 'Leading the frontend infrastructure team. Passionate about scalable systems.',
    status: 'available',
    lastUpdated: new Date(Date.now() - 2 * 60 * 1000),
    priorityLevel: 'critical',
    tags: ['engineering', 'leadership'],
  },
  {
    id: '2',
    name: 'Marcus Johnson',
    role: 'Product Manager',
    phone: '+1 555-0102',
    email: 'marcus.j@example.com',
    bio: 'Driving product vision and strategy. Always looking for user insights.',
    status: 'meeting',
    statusReason: 'Sprint planning until 3pm',
    lastUpdated: new Date(Date.now() - 15 * 60 * 1000),
    priorityLevel: 'critical',
    tags: ['product', 'leadership'],
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    role: 'Senior Developer',
    phone: '+1 555-0103',
    email: 'elena.r@example.com',
    bio: 'Backend specialist with expertise in distributed systems.',
    status: 'focus',
    statusReason: 'Feature implementation',
    lastUpdated: new Date(Date.now() - 45 * 60 * 1000),
    priorityLevel: 'normal',
    tags: ['engineering', 'backend'],
  },
  {
    id: '4',
    name: 'David Kim',
    role: 'DevOps Engineer',
    phone: '+1 555-0104',
    email: 'david.kim@example.com',
    bio: 'Infrastructure wizard. Making deployments seamless since 2018.',
    status: 'busy',
    statusReason: 'Deployment in progress',
    lastUpdated: new Date(Date.now() - 5 * 60 * 1000),
    priorityLevel: 'critical',
    tags: ['engineering', 'infrastructure'],
  },
  {
    id: '5',
    name: 'Lisa Thompson',
    role: 'UX Designer',
    phone: '+1 555-0105',
    email: 'lisa.t@example.com',
    bio: 'Creating delightful user experiences through research and design.',
    status: 'dnd',
    statusReason: 'User research session',
    lastUpdated: new Date(Date.now() - 30 * 60 * 1000),
    priorityLevel: 'normal',
    tags: ['design', 'research'],
  },
  {
    id: '6',
    name: 'James Wilson',
    role: 'CTO',
    phone: '+1 555-0106',
    email: 'james.w@example.com',
    bio: 'Technology visionary building the future of presence systems.',
    status: 'emergency',
    statusReason: 'Board meeting prep',
    lastUpdated: new Date(Date.now() - 10 * 60 * 1000),
    priorityLevel: 'critical',
    tags: ['leadership', 'executive'],
  },
  {
    id: '7',
    name: 'Priya Patel',
    role: 'Frontend Developer',
    phone: '+1 555-0107',
    email: 'priya.p@example.com',
    bio: 'React enthusiast crafting beautiful, performant interfaces.',
    status: 'available',
    lastUpdated: new Date(Date.now() - 1 * 60 * 1000),
    priorityLevel: 'normal',
    tags: ['engineering', 'frontend'],
  },
  {
    id: '8',
    name: 'Michael Brown',
    role: 'Security Analyst',
    phone: '+1 555-0108',
    email: 'michael.b@example.com',
    bio: 'Keeping systems secure and compliant. Zero-trust advocate.',
    status: 'offline',
    lastUpdated: new Date(Date.now() - 3 * 60 * 60 * 1000),
    priorityLevel: 'normal',
    tags: ['security', 'engineering'],
  },
  {
    id: '9',
    name: 'Amanda Foster',
    role: 'Data Scientist',
    phone: '+1 555-0109',
    email: 'amanda.f@example.com',
    bio: 'Transforming data into actionable intelligence with ML.',
    status: 'focus',
    statusReason: 'Model training',
    lastUpdated: new Date(Date.now() - 20 * 60 * 1000),
    priorityLevel: 'normal',
    tags: ['data', 'ml'],
  },
  {
    id: '10',
    name: 'Robert Chang',
    role: 'Backend Developer',
    phone: '+1 555-0110',
    email: 'robert.c@example.com',
    bio: 'API architect focused on performance and reliability.',
    status: 'available',
    lastUpdated: new Date(Date.now() - 8 * 60 * 1000),
    priorityLevel: 'normal',
    tags: ['engineering', 'backend'],
  },
];

export const getStatusCounts = (people: Person[]) => {
  const counts: Record<string, number> = {};
  people.forEach((person) => {
    counts[person.status] = (counts[person.status] || 0) + 1;
  });
  return counts;
};

export const getAvailablePeople = (people: Person[]) => {
  return people.filter((p) => p.status === 'available' || p.status === 'emergency');
};

export const getContactablePeople = (people: Person[]) => {
  return people.filter((p) => p.status === 'available' || p.status === 'emergency');
};
