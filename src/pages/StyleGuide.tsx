
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PSEFooter } from '@/components/PSEFooter';

const StyleGuide = () => {
  const navigate = useNavigate();

  const colors = [
    { name: 'PSE Teal', value: '#006671', className: 'bg-pse-teal', usage: 'Primary brand color' },
    { name: 'Teal Dark', value: '#004d56', className: 'bg-pse-tealDark', usage: 'Hover states' },
    { name: 'Teal Light', value: '#E7F5F7', className: 'bg-pse-tealLight', usage: 'Tinted backgrounds' },
    { name: 'Accent Yellow', value: '#FFDC00', className: 'bg-pse-yellow', usage: 'Accent highlights, CTAs' },
    { name: 'Yellow Dark', value: '#B8A000', className: 'bg-pse-yellowDark', usage: 'Hover states' },
    { name: 'Yellow Light', value: '#FFF9CC', className: 'bg-pse-yellowLight', usage: 'Warning backgrounds' },
  ];

  const statusColors = [
    { name: 'Success', className: 'bg-emerald-500', text: 'text-white' },
    { name: 'Warning', className: 'bg-amber-500', text: 'text-white' },
    { name: 'Error', className: 'bg-red-500', text: 'text-white' },
    { name: 'Info', className: 'bg-blue-500', text: 'text-white' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-t-4 border-t-pse-yellow bg-pse-teal shadow-md">
        <div className="max-w-6xl mx-auto flex items-center gap-4 py-5 px-4 md:px-8">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">PSE Design System</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 md:p-8 space-y-10">
        {/* Colors */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Brand Colors</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {colors.map((color) => (
              <div key={color.name} className="space-y-2">
                <div className={`${color.className} h-20 rounded-xl shadow-soft`} />
                <p className="text-sm font-semibold">{color.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{color.value}</p>
                <p className="text-xs text-muted-foreground">{color.usage}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Status Colors */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Status Colors</h2>
          <div className="flex gap-4 flex-wrap">
            {statusColors.map((s) => (
              <div key={s.name} className={`${s.className} ${s.text} px-6 py-3 rounded-xl font-semibold text-sm`}>
                {s.name}
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Typography</h2>
          <Card>
            <CardContent className="py-6 space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">H1 — Open Sans 36px Bold</p>
                <h1 className="text-4xl font-bold">The quick brown fox</h1>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">H2 — Open Sans 22px Bold</p>
                <h2 className="text-[22px] font-bold">The quick brown fox</h2>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">H3 — Open Sans 18px Medium</p>
                <h3 className="text-lg font-medium">The quick brown fox</h3>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Body — Open Sans 16px</p>
                <p>The quick brown fox jumps over the lazy dog.</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Monospace — JetBrains Mono</p>
                <p className="font-mono text-sm">const energy = "PSE";</p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Buttons */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Buttons</h2>
          <Card>
            <CardContent className="py-6 flex flex-wrap gap-4 items-center">
              <Button className="bg-pse-teal hover:bg-pse-tealDark text-white">Primary Teal</Button>
              <Button variant="outline" className="border-pse-teal text-pse-teal hover:bg-pse-tealLight">Secondary Outline</Button>
              <Button className="bg-pse-yellow hover:bg-pse-yellowDark text-foreground font-semibold">Accent Yellow</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="ghost">Ghost</Button>
            </CardContent>
          </Card>
        </section>

        {/* Cards */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Card Patterns</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Standard Card</CardTitle>
                <CardDescription>Default rounded-xl with soft shadow</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Standard card content goes here.</p>
              </CardContent>
            </Card>

            <Card className="pse-card-accent">
              <CardHeader>
                <CardTitle className="text-lg">Teal Accent Card</CardTitle>
                <CardDescription>Signature left border pattern</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Uses 4px teal left border — a PSE brand hallmark.</p>
              </CardContent>
            </Card>

            <div className="pse-glass rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-2">Glassmorphism</h3>
              <p className="text-sm text-muted-foreground">Premium frosted glass effect with backdrop blur.</p>
            </div>
          </div>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Badges</h2>
          <Card>
            <CardContent className="py-6 flex flex-wrap gap-3 items-center">
              <Badge className="bg-pse-teal/10 text-pse-teal border-0">Electric</Badge>
              <Badge className="bg-orange-100 text-orange-800 border-0">Gas</Badge>
              <Badge className="bg-emerald-100 text-emerald-800 border-0">Approved</Badge>
              <Badge className="bg-amber-100 text-amber-800 border-0">Pending</Badge>
              <Badge variant="destructive">Overdue</Badge>
              <Badge variant="secondary">Default</Badge>
            </CardContent>
          </Card>
        </section>

        {/* Shadows */}
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-4">Shadows</h2>
          <div className="flex flex-wrap gap-8 items-center">
            <div className="w-32 h-32 bg-card rounded-xl shadow-soft flex items-center justify-center text-sm text-muted-foreground">Soft</div>
            <div className="w-32 h-32 bg-card rounded-xl shadow-medium flex items-center justify-center text-sm text-muted-foreground">Medium</div>
            <div className="w-32 h-32 bg-card rounded-xl shadow-strong flex items-center justify-center text-sm text-muted-foreground">Strong</div>
          </div>
        </section>
      </main>
      <PSEFooter />
    </div>
  );
};

export default StyleGuide;
