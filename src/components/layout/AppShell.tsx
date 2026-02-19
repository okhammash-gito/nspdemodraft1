import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Home,
  Folder,
  Users,
  FileText,
  Wrench,
  Shield,
  ChevronDown,
  Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NspButton } from '../ui/nsp-components';
import { NotificationCenter } from '../notifications/NotificationCenter';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  user_type: 'internal' | 'external';
  avatar_url?: string;
}

interface AppShellProps {
  user?: User | null;
  unreadNotifications?: number;
  children: React.ReactNode;
}

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
  userTypes?: ('internal' | 'external')[];
}

const navigation: NavItem[] = [
  {
    path: '/dashboard',
    label: 'Dashboard',
    icon: Home,
    userTypes: ['internal'],
  },
  {
    path: '/project-owner',
    label: 'My Projects',
    icon: Home,
    userTypes: ['external'],
  },
  {
    path: '/projects',
    label: 'Projects',
    icon: Folder,
    userTypes: ['internal'],
  },
  {
    path: '/services',
    label: 'Services',
    icon: Wrench,
  },
  {
    path: '/admin/users',
    label: 'User Management',
    icon: Users,
    userTypes: ['internal'],
    roles: ['system_admin'],
  },
  {
    path: '/admin/projects',
    label: 'Project Administration',
    icon: Building2,
    userTypes: ['internal'],
  },
  {
    path: '/admin/reports',
    label: 'Reports',
    icon: FileText,
    userTypes: ['internal'],
  },
  {
    path: '/admin/system',
    label: 'System Settings',
    icon: Shield,
    userTypes: ['internal'],
    roles: ['system_admin'],
  },
];

const UserMenu: React.FC<{ user: User; onSignOut: () => void }> = ({ user, onSignOut }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const initials = user.full_name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase() || user.email[0].toUpperCase();
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 rounded-lg hover:bg-nsp-light-blue transition-colors"
      >
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt={user.full_name}
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-nsp-main-blue text-white flex items-center justify-center text-sm font-interstate font-bold">
            {initials}
          </div>
        )}
        <div className="hidden md:block text-left">
          <div className="text-sm font-interstate font-medium text-nsp-gray-dark">
            {user.full_name || user.email}
          </div>
          <div className="text-xs text-nsp-gray-medium">
            {user.user_type === 'internal' ? 'NSP Staff' : 'External User'}
          </div>
        </div>
        <ChevronDown className={cn(
          'w-4 h-4 text-nsp-gray-medium transition-transform',
          isOpen && 'rotate-180'
        )} />
      </button>
      
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-nsp-gray-light z-20">
            <div className="p-3 border-b border-nsp-gray-light">
              <div className="font-interstate font-medium text-nsp-gray-dark">
                {user.full_name || user.email}
              </div>
              <div className="text-sm text-nsp-gray-medium">{user.email}</div>
              <div className="text-xs text-nsp-bright-blue font-medium mt-1">
                {user.role?.replace('_', ' ').toUpperCase()} • {user.user_type?.toUpperCase()}
              </div>
            </div>
            <div className="p-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 w-full p-2 text-left text-sm text-nsp-gray-dark hover:bg-nsp-light-blue rounded-md transition-colors"
                onClick={() => setIsOpen(false)}
              >
                <User className="w-4 h-4" />
                Profile Settings
              </Link>
              <Link
                to="/settings/notifications"
                className="flex items-center gap-2 w-full p-2 text-left text-sm text-nsp-gray-dark hover:bg-nsp-light-blue rounded-md transition-colors"
                onClick={() => setIsOpen(false)}
              >
                <Bell className="w-4 h-4" />
                Notification Preferences
              </Link>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onSignOut();
                }}
                className="flex items-center gap-2 w-full p-2 text-left text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};


export const AppShell: React.FC<AppShellProps> = ({ 
  user, 
  unreadNotifications = 0, 
  children 
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  
  const handleSignOut = () => {
    // Handle sign out logic here
    console.log('Signing out...');
  };
  
  // Filter navigation based on user permissions
  const filteredNavigation = navigation.filter(item => {
    if (item.userTypes && !item.userTypes.includes(user?.user_type || 'external')) {
      return false;
    }
    if (item.roles && !item.roles.includes(user?.role || '')) {
      return false;
    }
    return true;
  });
  
  const isCurrentPath = (path: string) => {
    if (path === '/dashboard') return location.pathname === path;
    return location.pathname.startsWith(path);
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-nsp-gray-light sticky top-0 z-30">
        <div className="flex items-center justify-between h-16 px-4">
          {/* Logo and Menu Button */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-nsp-light-blue transition-colors"
            >
              <Menu className="w-5 h-5 text-nsp-gray-dark" />
            </button>
            
            <Link to="/dashboard" className="flex items-center gap-3">
              <img
                src="/nsp-logo-blue.png"
                alt="Nova Scotia Power"
                className="h-10 w-auto"
              />
              <div className="hidden sm:block">
                <div className="font-interstate font-bold text-lg text-nsp-main-blue">
                  LCD Portal
                </div>
                <div className="text-xs text-nsp-gray-medium font-calibri">
                  Large Customer Delivery
                </div>
              </div>
            </Link>
          </div>
          
          {/* User Actions */}
          <div className="flex items-center gap-2">
            {user && <NotificationCenter />}
            {user ? (
              <UserMenu user={user} onSignOut={handleSignOut} />
            ) : (
              <div className="flex items-center gap-2">
                <NspButton variant="secondary" size="sm" asChild>
                  <Link to="/login">Sign In</Link>
                </NspButton>
                <NspButton variant="primary" size="sm" asChild>
                  <Link to="/register">Register</Link>
                </NspButton>
              </div>
            )}
          </div>
        </div>
      </header>
      
      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 bg-white shadow-sm border-r border-nsp-gray-light min-h-[calc(100vh-4rem)]">
          <nav className="p-4 space-y-2">
            {filteredNavigation.map((item) => {
              const isActive = isCurrentPath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-interstate transition-colors',
                    isActive
                      ? 'bg-nsp-main-blue text-white'
                      : 'text-nsp-gray-dark hover:bg-nsp-light-blue hover:text-nsp-main-blue'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        
        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="fixed left-0 top-0 w-64 h-full bg-white shadow-xl z-50 lg:hidden">
              <div className="flex items-center justify-between p-4 border-b border-nsp-gray-light">
                <div className="flex items-center gap-3">
                  <img
                    src="/nsp-logo-blue.png"
                    alt="Nova Scotia Power"
                    className="h-8 w-auto"
                  />
                  <div className="font-interstate font-bold text-nsp-main-blue">
                    LCD Portal
                  </div>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-lg hover:bg-nsp-light-blue transition-colors"
                >
                  <X className="w-5 h-5 text-nsp-gray-dark" />
                </button>
              </div>
              
              <nav className="p-4 space-y-2">
                {filteredNavigation.map((item) => {
                  const isActive = isCurrentPath(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-interstate transition-colors',
                        isActive
                          ? 'bg-nsp-main-blue text-white'
                          : 'text-nsp-gray-dark hover:bg-nsp-light-blue hover:text-nsp-main-blue'
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </>
        )}
        
        {/* Main Content */}
        <main className="flex-1 lg:ml-0">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};