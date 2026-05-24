import { memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Heart, Users, Shield, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useIsMobile } from '@/hooks/use-mobile';

const mobileNavItems = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/friends', label: 'Friends', icon: Heart },
  { path: '/people', label: 'People', icon: Users },
  { path: '/admin', label: 'Admin', icon: Shield },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const MobileNav = memo(function MobileNav() {
  const location = useLocation();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  // Don't show on login/signup pages or on desktop
  if (!isMobile || location.pathname === '/login' || location.pathname === '/signup') {
    return null;
  }

  // Don't show settings if not logged in
  const navItems = user 
    ? mobileNavItems 
    : mobileNavItems.filter(item => item.path !== '/settings');

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-card border-t border-border rounded-none safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 min-w-[60px]',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className={cn('w-5 h-5', isActive && 'text-primary')} />
              <span className={cn(
                'text-[10px] font-medium',
                isActive && 'text-primary'
              )}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
});
