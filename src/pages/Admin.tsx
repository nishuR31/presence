import { useState } from 'react';
import { Link } from 'react-router-dom';
import { mockPeople } from '@/data/mockData';
import { StatusType, STATUS_CONFIG } from '@/types/presence';
import { Shield, Users, Radio, Server, RefreshCw, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Admin() {
  const [selectedPerson, setSelectedPerson] = useState<string | null>(null);
  const [overrideStatus, setOverrideStatus] = useState<StatusType | null>(null);

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-lg bg-primary/10">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gradient">Admin Panel</h1>
            <p className="text-muted-foreground">Manage presence and system controls</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* System Status */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Server className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">System Status</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">WebSocket</span>
                <span className="flex items-center gap-2 text-sm text-status-available">
                  <span className="w-2 h-2 rounded-full bg-status-available animate-pulse" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Redis</span>
                <span className="flex items-center gap-2 text-sm text-status-available">
                  <span className="w-2 h-2 rounded-full bg-status-available" />
                  Healthy
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Sync</span>
                <span className="text-sm text-muted-foreground">Just now</span>
              </div>
              <button className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                <RefreshCw className="w-4 h-4" />
                Force Sync
              </button>
            </div>
          </div>

          {/* Override Controls */}
          <div className="lg:col-span-2 glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Radio className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Status Override</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Manually override a person's status. This will persist until cleared.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Person Select */}
              <div>
                <label className="block text-sm font-medium mb-2">Select Person</label>
                <select
                  value={selectedPerson || ''}
                  onChange={(e) => setSelectedPerson(e.target.value || null)}
                  className="w-full px-3 py-2 rounded-lg bg-secondary/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">Choose a person...</option>
                  {mockPeople.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name} - {person.role}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Select */}
              <div>
                <label className="block text-sm font-medium mb-2">Override Status</label>
                <select
                  value={overrideStatus || ''}
                  onChange={(e) => setOverrideStatus((e.target.value as StatusType) || null)}
                  className="w-full px-3 py-2 rounded-lg bg-secondary/50 border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  disabled={!selectedPerson}
                >
                  <option value="">Select status...</option>
                  {Object.values(STATUS_CONFIG).map((status) => (
                    <option key={status.type} value={status.type}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                disabled={!selectedPerson || !overrideStatus}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg font-medium transition-colors',
                  selectedPerson && overrideStatus
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                )}
              >
                Apply Override
              </button>
              <button
                disabled={!selectedPerson}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium border transition-colors',
                  selectedPerson
                    ? 'border-border hover:bg-secondary/50'
                    : 'border-muted text-muted-foreground cursor-not-allowed'
                )}
              >
                Clear Override
              </button>
            </div>
          </div>
        </div>

        {/* Active Overrides */}
        <div className="mt-6 glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">Active Overrides</h2>
          </div>
          <div className="text-center py-8 text-muted-foreground">
            <p>No active overrides</p>
            <p className="text-sm mt-1">Overrides will appear here when applied</p>
          </div>
        </div>

        {/* Audit Log Preview */}
        <div className="mt-6 glass-card p-6">
          <h2 className="font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Sarah Chen changed status to Available</span>
              <span className="text-xs text-muted-foreground">2 min ago</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Marcus Johnson entered meeting</span>
              <span className="text-xs text-muted-foreground">15 min ago</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Elena Rodriguez enabled Focus Mode</span>
              <span className="text-xs text-muted-foreground">45 min ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
