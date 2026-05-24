import { useMemo, useState, useCallback } from 'react';
import { mockPeople, getStatusCounts } from '@/data/mockData';
import { PersonCard } from '@/components/PersonCard';
import { StatusFilter } from '@/components/StatusFilter';
import { SearchBar } from '@/components/SearchBar';
import { StatusType } from '@/types/presence';
import { LayoutGrid, List } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function People() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState<StatusType[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const statusCounts = useMemo(() => getStatusCounts(mockPeople), []);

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

    // Sort: available first, then by priority, then by name
    result.sort((a, b) => {
      if (a.status === 'available' && b.status !== 'available') return -1;
      if (a.status !== 'available' && b.status === 'available') return 1;
      if (a.priorityLevel === 'critical' && b.priorityLevel !== 'critical') return -1;
      if (a.priorityLevel !== 'critical' && b.priorityLevel === 'critical') return 1;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [searchQuery, selectedStatuses]);

  const handleStatusToggle = useCallback((status: StatusType) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  }, []);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gradient">People</h1>
          <p className="mt-1 text-muted-foreground">
            {mockPeople.length} people in your organization
          </p>
        </div>

        {/* Search, Filters & View Toggle */}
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
            <div className="flex items-start gap-1">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  viewMode === 'grid'
                    ? 'bg-primary/10 text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  viewMode === 'list'
                    ? 'bg-primary/10 text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* People Display */}
        {viewMode === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPeople.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredPeople.map((person) => (
              <PersonCard key={person.id} person={person} compact />
            ))}
          </div>
        )}

        {filteredPeople.length === 0 && (
          <div className="glass-card p-12 text-center">
            <p className="text-muted-foreground">No people match your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
