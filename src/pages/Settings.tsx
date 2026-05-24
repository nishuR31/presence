import { useState } from 'react';
import { Settings as SettingsIcon, Eye, Zap, Monitor, AlertTriangle, Shield, LogOut, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { TOTPSetup } from '@/components/TOTPSetup';
import { useNavigate, Link } from 'react-router-dom';
import { SettingsToggle } from '@/components/settings/SettingsToggle';
import { StatusUpdateSection } from '@/components/settings/StatusUpdateSection';
import { useToast } from '@/hooks/use-toast';

export default function Settings() {
  const { user, logout, updateStatus } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [animations, setAnimations] = useState(true);
  const [compactMode, setCompactMode] = useState(false);
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [showTOTPSetup, setShowTOTPSetup] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleStatusChange = (status: typeof user extends null ? never : NonNullable<typeof user>['status'], reason?: string) => {
    updateStatus(status, reason);
    toast({
      title: 'Status updated',
      description: `You are now ${status}${reason ? `: ${reason}` : ''}`,
    });
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 rounded-lg bg-primary/10">
            <SettingsIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gradient">Settings</h1>
            <p className="text-muted-foreground">Customize your experience</p>
          </div>
        </div>

        {/* Status Update Section - Only show when logged in */}
        {user && (
          <div className="mb-6">
            <StatusUpdateSection
              currentStatus={user.status}
              currentReason={user.statusReason}
              onStatusChange={handleStatusChange}
            />
          </div>
        )}

        {/* Account Section */}
        <div className="glass-card p-6 mb-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <User className="w-4 h-4" />
            Account
          </h2>
          {user ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div>
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>

              {/* TOTP Setup */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-muted/50 text-muted-foreground">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">
                      {user.totpEnabled 
                        ? 'TOTP is enabled for your account' 
                        : 'Add extra security with authenticator app'}
                    </p>
                  </div>
                </div>
                <Button 
                  variant={user.totpEnabled ? "outline" : "default"}
                  size="sm"
                  onClick={() => setShowTOTPSetup(true)}
                >
                  {user.totpEnabled ? 'Manage' : 'Enable'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-4 text-center">
              <p className="text-muted-foreground mb-4">Sign in to access account settings</p>
              <div className="flex gap-3 justify-center">
                <Button asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/signup">Sign Up</Link>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Display Settings */}
        <div className="glass-card p-6 mb-6">
          <h2 className="font-semibold mb-4">Display</h2>
          <SettingsToggle
            enabled={reduceMotion}
            onChange={setReduceMotion}
            label="Reduce Motion"
            description="Minimize animations for accessibility"
            icon={<Eye className="w-4 h-4" />}
          />
          <SettingsToggle
            enabled={animations}
            onChange={setAnimations}
            label="Enable Animations"
            description="Show status pulse and transition effects"
            icon={<Zap className="w-4 h-4" />}
          />
          <SettingsToggle
            enabled={compactMode}
            onChange={setCompactMode}
            label="Compact Layout"
            description="Show more people in less space"
            icon={<Monitor className="w-4 h-4" />}
          />
        </div>

        {/* View Filters */}
        <div className="glass-card p-6 mb-6">
          <h2 className="font-semibold mb-4">View Filters</h2>
          <SettingsToggle
            enabled={emergencyOnly}
            onChange={setEmergencyOnly}
            label="Emergency Only Mode"
            description="Only show people who can be contacted for emergencies"
            icon={<AlertTriangle className="w-4 h-4" />}
          />
        </div>

        {/* Theme Info */}
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4">Theme</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-muted-foreground">
                Optimized for low-light environments
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              Active
            </span>
          </div>
        </div>

        {/* Version */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Presence v1.0.0</p>
          <p className="mt-1">Real-time availability infrastructure</p>
        </div>
      </div>

      {/* TOTP Setup Modal */}
      {showTOTPSetup && <TOTPSetup onClose={() => setShowTOTPSetup(false)} />}
    </div>
  );
}
