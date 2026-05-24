import { useMemo, useState, useCallback } from 'react';
import { mockPeople, getStatusCounts, getContactablePeople } from '@/data/mockData';
import { PersonCard } from '@/components/PersonCard';
import { StatusFilter } from '@/components/StatusFilter';
import { SearchBar } from '@/components/SearchBar';
import { StatsCard } from '@/components/StatsCard';
import { LiveIndicator } from '@/components/LiveIndicator';
import { PullToRefresh } from '@/components/PullToRefresh';
import { StatusType } from '@/types/presence';
import { Users, UserCheck, UserX, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<StatusType[]>([]);

  const statusCounts = useMemo(() => getStatusCounts(mockPeople), []);
  const contactablePeople = useMemo(() => getContactablePeople(mockPeople), []);

  const filteredPeople = useMemo(() => {
    let result = mockPeople;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.role.toLowerCase().includes(query) ||
          p.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    if (selectedStatuses.length > 0) {
      result = result.filter((p) => selectedStatuses.includes(p.status));
    }

    return result;
  }, [searchQuery, selectedStatuses]);

  const handleStatusToggle = useCallback((status: StatusType) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  }, []);

  const criticalUnavailable = useMemo(
    () =>
      mockPeople.filter(
        (p) => p.priorityLevel === 'critical' && p.status !== 'available'
      ),
    []
  );

  const { toast } = useToast();

  const handleRefresh = useCallback(async () => {
    // Simulate refresh - in real app, this would refetch data
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast({ title: 'Refreshed', description: 'Status data updated' });
  }, [toast]);

  return (
    <PullToRefresh onRefresh={handleRefresh} className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gradient">Presence Dashboard</h1>
              <LiveIndicator />
            </div>
            <p className="mt-1 text-muted-foreground">
              Real-time availability across your organization
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total People"
            value={mockPeople.length}
            icon={Users}
          />
          <StatsCard
            title="Available Now"
            value={contactablePeople.length}
            icon={UserCheck}
            description="Ready to connect"
          />
          <StatsCard
            title="Unavailable"
            value={mockPeople.length - contactablePeople.length}
            icon={UserX}
          />
          <StatsCard
            title="Critical Busy"
            value={criticalUnavailable.length}
            icon={AlertTriangle}
            description="Key people unavailable"
          />
        </div>

        {/* Search & Filters */}
        <div className="glass-card p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              className="lg:w-80"
            />
            <div className="flex-1">
              <StatusFilter
                selectedStatuses={selectedStatuses}
                onStatusToggle={handleStatusToggle}
                counts={statusCounts}
              />
            </div>
          </div>
        </div>

        {/* People Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPeople.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </div>

        {filteredPeople.length === 0 && (
          <div className="glass-card p-12 text-center">
            <p className="text-muted-foreground">No people match your filters</p>
          </div>
        )}

        {/* Contactable Summary */}
        {contactablePeople.length > 0 && (
          <div className="mt-8 glass-card p-4 glow-purple">
            <div className="flex items-center gap-2 mb-3">
              <span className="status-indicator status-available" />
              <h2 className="font-semibold">Contactable Right Now</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {contactablePeople.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-status-available/10 text-sm"
                >
                  <span className="w-2 h-2 rounded-full bg-status-available" />
                  <span>{person.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
