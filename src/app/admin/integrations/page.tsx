'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Search,
  Zap,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useIntegrations, type Integration, type IntegrationCredentials } from '@/contexts/integrations-context';
import { IntegrationCard } from '@/components/integrations/integration-card';

const categories = ['All', 'Social Media', 'Email Marketing', 'Analytics', 'AI Tools', 'Monetization', 'Marketing'];

export interface AdProvider {
  id: string;
  name: string;
  description: string;
  fields: { id: string; label: string; type: 'text' | 'password'; placeholder: string; }[];
}

const adProviders: AdProvider[] = [
  { id: 'adsense', name: 'Google AdSense', description: 'The original, most popular ad network.', fields: [{ id: 'publisherId', label: 'Publisher ID', type: 'text', placeholder: 'ca-pub-0123456789' }] },
  { id: 'carbon', name: 'Carbon Ads', description: 'High-quality ads for tech and design audiences.', fields: [{ id: 'zoneId', label: 'Zone ID', type: 'text', placeholder: 'carbon-zone-123' }, {id: 'serveId', label: 'Serve ID', type: 'text', placeholder: 'CES-123'}] },
  { id: 'mediavine', name: 'Mediavine', description: 'Full-service ad management for lifestyle content.', fields: [{ id: 'siteId', label: 'Site ID', type: 'text', placeholder: 'your-site-name' }] },
  { id: 'adthrive', name: 'AdThrive', description: 'Premium ad management for high-traffic blogs.', fields: [{ id: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Enter your API key' }] },
  { id: 'ezoic', name: 'Ezoic', description: 'AI-powered platform to optimize ad revenue.', fields: [{ id: 'appId', label: 'App ID', type: 'text', placeholder: 'ezoic-app-id' }] },
];


export default function IntegrationsPage() {
  const { toast } = useToast();
  const { integrations, updateIntegration, getIntegration, initialIntegrations, getCredentials } = useIntegrations();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [isAdProviderDialogOpen, setAdProviderDialogOpen] = useState(false);
  const [selectedAdProvider, setSelectedAdProvider] = useState<AdProvider | null>(null);
  const [adProviderConnectionCallback, setAdProviderConnectionCallback] = useState<(() => void) | null>(null);
  const [adCredentials, setAdCredentials] = useState<Record<string, string>>({});

  const handleManage = (id: Integration['id'], connected: boolean, newName?: string, credentials?: IntegrationCredentials) => {
    const integration = getIntegration(id);
    if (!integration) return;
    
    if (connected) {
      updateIntegration(id, { name: newName || integration.name, connected: true, enabled: true }, credentials);
      toast({
        title: `Integration Connected`,
        description: `${newName || integration.name} has been connected.`,
      });
    } else {
      const originalIntegration = initialIntegrations.find(init => init.id === id);
       updateIntegration(id, { 
          name: originalIntegration ? originalIntegration.name : integration.name, 
          connected: false, 
          enabled: false 
      });
      toast({
        title: `Integration Disconnected`,
        description: `${integration.name} has been disconnected.`,
        variant: 'destructive',
      });
    }
  };
  
  const handleAdProviderConnect = (provider: AdProvider) => {
    const requiredFields = provider.fields.every(field => adCredentials[field.id]);
    if (!requiredFields) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please fill in all required fields.',
      });
      return;
    }
    
    handleManage('advertising', true, provider.name, adCredentials);
    if (adProviderConnectionCallback) {
        adProviderConnectionCallback();
    }
    closeDialog();
  };

  const handleAdProviderSelect = (callback: () => void) => {
    const adIntegration = getIntegration('advertising');
    if (adIntegration?.connected) {
        const currentProvider = adProviders.find(p => p.name === adIntegration.name);
        setSelectedAdProvider(currentProvider || null);
    }
    setAdProviderConnectionCallback(() => callback);
    setAdProviderDialogOpen(true);
  };


  const filteredIntegrations = integrations.filter((integration) => {
    const matchesCategory =
      activeTab === 'All' || integration.category === activeTab;
    const matchesSearch = integration.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const closeDialog = () => {
    setAdProviderDialogOpen(false);
    setSelectedAdProvider(null);
    setAdProviderConnectionCallback(null);
    setAdCredentials({});
  };

  const adIntegration = getIntegration('advertising');
  const isAdIntegrationConnected = adIntegration?.connected;
  const existingAdCredentials = getCredentials('advertising');
  
  const handleAdDisconnect = () => {
    handleManage('advertising', false);
    closeDialog();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Zap />
            <CardTitle>Integrations & Connections</CardTitle>
          </div>
          <CardDescription>
            Connect your blog to other services to expand its functionality.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search integrations..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category}>
              {category}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIntegrations.map((integration) => (
            <IntegrationCard 
                key={integration.id}
                integration={integration}
                onManage={handleManage}
                onAdProviderSelect={handleAdProviderSelect}
            />
          ))}
        </div>
      </Tabs>
      {filteredIntegrations.length === 0 && (
        <div className="text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-semibold">No integrations found</h3>
          <p>Try adjusting your search or filter.</p>
        </div>
      )}

      <Dialog open={isAdProviderDialogOpen} onOpenChange={closeDialog}>
        <DialogContent>
          <DialogHeader>
             {selectedAdProvider && isAdIntegrationConnected && (
              <Button variant="ghost" size="sm" className="absolute left-4 top-4" onClick={() => setSelectedAdProvider(null)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            )}
            <DialogTitle>{selectedAdProvider ? `Configure ${selectedAdProvider.name}` : 'Choose Ad Provider'}</DialogTitle>
            <DialogDescription>
              {selectedAdProvider ? 'Please enter the required details to connect.' : 'Select an advertising network to connect to your blog.'}
            </DialogDescription>
          </DialogHeader>
          
          {!selectedAdProvider ? (
            <div className="space-y-4 pt-4">
              {adProviders.map((provider) => (
                <button
                  key={provider.id}
                  onClick={() => setSelectedAdProvider(provider)}
                  className="w-full text-left p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <h4 className="font-semibold">{provider.name}</h4>
                  <p className="text-sm text-muted-foreground">{provider.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); handleAdProviderConnect(selectedAdProvider); }}>
              <div className="space-y-4 pt-4">
                {selectedAdProvider.fields.map(field => (
                  <div key={field.id} className="space-y-2">
                    <Label htmlFor={field.id}>{field.label}</Label>
                    <Input 
                      id={field.id} 
                      type={field.type} 
                      placeholder={field.placeholder} 
                      defaultValue={isAdIntegrationConnected && existingAdCredentials?.[field.id] ? "•••••••••••••" : ""} 
                      onChange={(e) => setAdCredentials(prev => ({ ...prev, [field.id]: e.target.value }))}
                      required 
                    />
                  </div>
                ))}
              </div>
              <DialogFooter className="pt-6 justify-between sm:justify-between">
                {isAdIntegrationConnected ? (
                  <Button type="button" variant="destructive" onClick={handleAdDisconnect}>Disconnect</Button>
                 ) : (
                  <div></div>
                 )}
                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
                    <Button type="submit">{isAdIntegrationConnected ? 'Save' : 'Connect'}</Button>
                </div>
              </DialogFooter>
            </form>
          )}

        </DialogContent>
      </Dialog>
    </div>
  );
}
