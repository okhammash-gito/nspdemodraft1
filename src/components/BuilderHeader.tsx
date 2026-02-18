
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from '@/components/ui/sidebar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Bell, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export const BuilderHeader = () => {
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Document required: Updated site plan", time: "2 hours ago", read: false },
    { id: 2, message: "Inspection scheduled for Westlake Residences", time: "Yesterday", read: false },
    { id: 3, message: "Service request approved", time: "May 18, 2025", read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 border-t-4 border-t-pse-yellow bg-pse-teal shadow-md px-4 flex items-center justify-between">
      <div className="flex items-center">
        <SidebarTrigger className="mr-4 lg:hidden text-white" />
        <img src="/pse-logo.png" alt="PSE Logo" className="h-8 w-auto mr-3 hidden sm:block" />
        <span className="text-white font-bold text-sm mr-4 hidden lg:block">Builder Portal</span>
        <div className="relative w-64 hidden md:block">
          <Input 
            placeholder="Search projects..."
            className="pl-8 bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:bg-white/20"
          />
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-white/60" />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative text-white hover:bg-white/10">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 bg-pse-yellow text-pse-tealDark text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex justify-between items-center">
              <span>Notifications</span>
              <Button variant="link" size="sm" className="h-auto p-0 text-pse-teal">Mark all as read</Button>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map(notification => (
              <DropdownMenuItem key={notification.id} className={`p-3 cursor-pointer ${!notification.read ? 'bg-pse-tealLight' : ''}`}>
                <div className="space-y-1 w-full">
                  <div className="flex justify-between items-start">
                    <p className={`text-sm ${!notification.read ? 'font-medium' : ''}`}>{notification.message}</p>
                    {!notification.read && <span className="h-2 w-2 bg-pse-teal rounded-full"></span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{notification.time}</p>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center font-medium text-pse-teal">
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full hover:bg-white/10">
              <Avatar className="h-8 w-8">
                <AvatarImage src="" alt="User" />
                <AvatarFallback className="bg-pse-yellow text-pse-tealDark font-bold">PB</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Pacific Builder Co.</p>
                <p className="text-xs leading-none text-muted-foreground">
                  john.doe@pacificbuilder.com
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Company Settings</DropdownMenuItem>
            <DropdownMenuItem>Billing</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
