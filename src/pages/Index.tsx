
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { PSEFooter } from '@/components/PSEFooter';

const Index = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="w-full border-t-4 border-t-pse-yellow bg-pse-teal shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center py-5 px-4 md:px-8">
          <div className="flex items-center gap-3">
            <img src="/pse-logo.png" alt="PSE Logo" className="h-10 w-auto" />
            <h1 className="text-2xl font-bold text-white">PSE Service Portal</h1>
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-4xl text-center mb-8 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Welcome to Puget Sound Energy's Service Portal
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Select your portal experience to continue
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl animate-fade-in">
          {/* Builder Portal Card */}
          <Card className="rounded-xl shadow-soft hover:shadow-medium hover:scale-[1.02] transition-all duration-200 pse-card-accent">
            <CardHeader className="bg-pse-tealLight py-6 rounded-t-xl">
              <div className="flex justify-center mb-4">
                <svg 
                  width="64" 
                  height="64" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="#006671" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="M2 9V5a2 2 0 0 1 2-2h4" />
                  <path d="M20 9V5a2 2 0 0 0-2-2h-3" />
                  <path d="M9 3h6" />
                  <rect width="20" height="14" x="2" y="9" rx="2" />
                  <path d="M12 16v2" />
                  <path d="M9 21h6" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-center text-foreground">Builder Portal</h3>
            </CardHeader>
            <CardContent className="py-6">
              <ul className="space-y-2 text-muted-foreground">
                {["Submit service requests", "Track application status", "Upload documents", "Schedule inspections"].map((item) => (
                  <li key={item} className="flex items-center">
                    <svg className="w-5 h-5 mr-2 text-pse-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-pse-teal hover:bg-pse-tealDark text-white transition-colors"
                onClick={() => navigate('/builder-portal')}
              >
                Enter Builder Portal
              </Button>
            </CardFooter>
          </Card>
          
          {/* Utility Portal Card */}
          <Card className="rounded-xl shadow-soft hover:shadow-medium hover:scale-[1.02] transition-all duration-200 pse-card-accent">
            <CardHeader className="bg-pse-yellowLight py-6 rounded-t-xl">
              <div className="flex justify-center mb-4">
                <svg 
                  width="64" 
                  height="64" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="#006671" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-center text-foreground">PSE Admin Portal</h3>
            </CardHeader>
            <CardContent className="py-6">
              <ul className="space-y-2 text-muted-foreground">
                {["Review service requests", "Manage engineering workflows", "Schedule construction", "View analytics & reports"].map((item) => (
                  <li key={item} className="flex items-center">
                    <svg className="w-5 h-5 mr-2 text-pse-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-pse-yellow hover:bg-pse-yellowDark text-foreground font-semibold transition-colors"
                onClick={() => navigate('/pse-admin-portal')}
              >
                Enter PSE Admin Portal
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
      
      <PSEFooter />
    </div>
  );
};

export default Index;
