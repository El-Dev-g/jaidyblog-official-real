'use client';

import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useIntegrations, type Integration, type IntegrationCredentials } from '@/contexts/integrations-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Loader2, Bird, Share2, Mail, BarChart3, Bot, CreditCard, BadgeDollarSign, Zap, CheckCircle, AlertTriangle, Camera, Briefcase, Send, MousePointer, Search, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const getIcon = (iconName: string) => {
  switch (iconName) {
    case 'Bird': return Bird;
    case 'Share2': return Share2;
    case 'Mail': return Mail;
    case 'BarChart3': return BarChart3;
    case 'Bot': return Bot;
    case 'CreditCard': return CreditCard;
    case 'BadgeDollarSign': return BadgeDollarSign;
    case 'Camera': return Camera;
    case 'Briefcase': return Briefcase;
    case 'Send': return Send;
    case 'MousePointer': return MousePointer;
    case 'Search': return Search;
    case 'Calendar': return Calendar;
    default: return Zap;
  }
};

interface IntegrationCardProps {
  integration: Integration;
  onManage: (id: Integration['id'], connected: boolean, name?: string, credentials?: IntegrationCredentials) => void;
  onAdProviderSelect: (callback: () => void) => void;
}

function ApiKeyDialog({
  isOpen,
  onClose,
  onConnect,
  onDisconnect,
  serviceName,
  fields,
  isConnected,
  existingCredentials,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (keys: Record<string, string>) => void;
  onDisconnect: () => void;
  serviceName: string;
  fields: { id: string; label: string; placeholder: string; type: 'text' | 'password' }[];
  isConnected: boolean;
  existingCredentials?: IntegrationCredentials;
}) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  
  const handleConnect = () => {
    onConnect(keys);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isConnected ? 'Manage' : 'Connect to'} {serviceName}</DialogTitle>
          <DialogDescription>
            {isConnected ? 'Update your API credentials or disconnect the service.' : 'Please enter your API credentials to connect your account.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {fields.map(field => (
             <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id}>{field.label}</Label>
                <Input
                  id={field.id}
                  type={field.type}
                  placeholder={field.placeholder}
                  defaultValue={isConnected && existingCredentials?.[field.id] ? '••••••••••••' : ''}
                  onChange={(e) => setKeys(prev => ({...prev, [field.id]: e.target.value}))}
                />
              </div>
          ))}
        </div>
        <DialogFooter className="justify-between sm:justify-between">
            {isConnected ? (
              <Button variant="destructive" onClick={onDisconnect}>Disconnect</Button>
            ) : (
                <div></div>
            )}
          <div className="flex gap-2">
             <Button variant="outline" onClick={onClose}>Cancel</Button>
             <Button onClick={handleConnect}>{isConnected ? 'Save Changes' : 'Connect'}</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export function IntegrationCard({ integration, onManage, onAdProviderSelect }: IntegrationCardProps) {
  const { toast } = useToast();
  const { updateIntegration, getCredentials } = useIntegrations();
  const [isInstalling, setIsInstalling] = useState(false);
  const [isApiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);

  const Icon = getIcon(integration.icon);
  const existingCredentials = getCredentials(integration.id);
  const needsConfiguration = [
    'mailchimp', 'convertkit', 'google-analytics', 'hotjar', 
    'stripe', 'advertising', 'twitter', 'facebook', 'instagram', 
    'linkedin', 'seo-tools', 'buffer', 'zapier'
  ].includes(integration.id);

const handleInstall = async () => {
      setIsInstalling(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateIntegration(integration.id, { installed: true });
      toast({
        title: 'Extension Installed',
        description: `${integration.name} has been installed. You can now connect it.`,
      });
      setIsInstalling(false);
    };

    const handleUninstall = async () => {
      setIsInstalling(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      updateIntegration(integration.id, { installed: false, connected: false, enabled: false });
      toast({
        title: 'Extension Uninstalled',
        description: `${integration.name} has been uninstalled.`,
        variant: 'destructive',
      });
      setIsInstalling(false);
    };

  const handleToggleEnabled = (enabled: boolean) => {
    updateIntegration(integration.id, { enabled });
    toast({
      title: `Integration ${enabled ? 'Enabled' : 'Disabled'}`,
      description: `${integration.name} has been ${enabled ? 'enabled' : 'disabled'}.`,
    });
  };

  const handleSimpleConnect = () => {
    onManage(integration.id, !integration.connected);
  }

  const handleApiKeyConnect = async (keys: Record<string, string>) => {
    const requiredFields = getFieldsForIntegration();
    const allKeysProvided = requiredFields.every(field => keys[field.id]);
    
    if(!allKeysProvided && !integration.connected){
       toast({
        variant: "destructive",
        title: "Missing Fields",
        description: "Please fill out all required API fields.",
      });
      return;
    }

    onManage(integration.id, true, undefined, keys);
    setApiKeyDialogOpen(false);
    toast({
      title: 'Integration Connected',
      description: `${integration.name} has been connected successfully.`,
    });
  };
  
  const handleDisconnect = () => {
    onManage(integration.id, false);
    setApiKeyDialogOpen(false);
  }

  const getFieldsForIntegration = (): { id: string; label: string; placeholder: string; type: 'text' | 'password' }[] => {
    switch(integration.id) {
      case 'mailchimp': return [{ id: 'apiKey', label: 'API Key', placeholder: 'Enter your Mailchimp API Key', type: 'password' }];
      case 'convertkit': return [{ id: 'apiKey', label: 'API Key', placeholder: 'Enter your ConvertKit API Key', type: 'password' }];
      case 'google-analytics': return [{ id: 'measurementId', label: 'Measurement ID', placeholder: 'G-XXXXXXXXXX', type: 'text' }];
      case 'hotjar': return [{ id: 'siteId', label: 'Site ID', placeholder: 'Enter your Hotjar Site ID', type: 'text' }];
      case 'stripe': return [{ id: 'secretKey', label: 'Secret Key', placeholder: 'sk_test_...', type: 'password' }];
      case 'twitter': return [
          { id: 'apiKey', label: 'API Key', placeholder: 'Enter your Twitter API Key', type: 'password' },
          { id: 'apiSecret', label: 'API Secret', placeholder: 'Enter your Twitter API Secret', type: 'password' },
      ];
       case 'facebook': return [
          { id: 'pageId', label: 'Facebook Page ID', placeholder: 'Enter your Page ID', type: 'text' },
          { id: 'accessToken', label: 'Access Token', placeholder: 'Enter your Access Token', type: 'password' },
      ];
      case 'instagram': return [
          { id: 'accountId', label: 'Account ID', placeholder: 'Enter your Instagram Business Account ID', type: 'text' },
          { id: 'accessToken', label: 'Access Token', placeholder: 'Enter your Access Token', type: 'password' },
      ];
      case 'linkedin': return [
          { id: 'clientId', label: 'Client ID', placeholder: 'Enter your LinkedIn Client ID', type: 'text' },
          { id: 'clientSecret', label: 'Client Secret', placeholder: 'Enter your Client Secret', type: 'password' },
      ];
      case 'seo-tools': return [{ id: 'apiKey', label: 'API Key', placeholder: 'Enter your SEO Tools API Key', type: 'password' }];
      case 'buffer': return [{ id: 'accessToken', label: 'Access Token', placeholder: 'Enter your Buffer Access Token', type: 'password' }];
      case 'zapier': return [{ id: 'webhookUrl', label: 'Webhook URL', placeholder: 'https://hooks.zapier.com/...', type: 'text' }];
      default: return [];
    }
  }

  const handleManageClick = () => {
    if (integration.id === 'advertising') {
        const callback = () => onManage(integration.id, true, integration.name);
        onAdProviderSelect(callback);
    } else if (getFieldsForIntegration().length > 0) {
      setApiKeyDialogOpen(true);
    } 
    else {
      handleSimpleConnect();
    }
  }
  
const getButton = () => {
      if (!integration.installed) {
        const isLoading = isInstalling;
        return (
          <Button variant="outline" onClick={handleInstall} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isLoading ? 'Installing...' : 'Install'}
          </Button>
        );
      }
      if (integration.connected) {
          if (needsConfiguration) {
              return <Button variant="secondary" onClick={handleManageClick}>Manage</Button>;
          }
          return <Button variant="destructive" onClick={() => onManage(integration.id, false)}>Disconnect</Button>;
      }
      return (
        <div className="flex gap-2">
          <Button onClick={handleManageClick}>Connect</Button>
          <Button variant="outline" onClick={handleUninstall} disabled={isInstalling}>
            {isInstalling ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Uninstall'}
          </Button>
        </div>
      );
    };
  
  const connectionStatus = integration.connected
    ? { text: 'Connected', icon: CheckCircle, color: 'text-green-500' }
    : { text: 'Not Connected', icon: AlertTriangle, color: 'text-amber-500' };

  return (
    <>
      <Card className="flex flex-col">
        <CardHeader className="flex flex-row items-start gap-4 space-y-0">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 flex items-center justify-center bg-secondary rounded-lg">
              <Icon className="w-6 h-6 text-secondary-foreground" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <CardTitle>{integration.name}</CardTitle>
            <CardDescription className="line-clamp-2">{integration.description}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow flex items-end justify-between">
          <div className="text-xs text-muted-foreground font-medium">
            {integration.category}
          </div>
          {integration.installed && (
            <div className="flex items-center gap-2">
                <connectionStatus.icon className={`h-4 w-4 ${connectionStatus.color}`} />
                <span className={`text-sm font-medium ${connectionStatus.color}`}>{connectionStatus.text}</span>
            </div>
          )}
        </CardContent>
         <CardFooter className="flex items-center justify-between">
            {getButton()}
            {integration.connected && (
            <div className="flex items-center space-x-2">
              <Switch
                id={`switch-${integration.id}`}
                checked={integration.enabled}
                onCheckedChange={handleToggleEnabled}
                aria-label={`Toggle ${integration.name} integration`}
              />
              <Label
                htmlFor={`switch-${integration.id}`}
                className="text-sm font-medium text-muted-foreground"
              >
                {integration.enabled ? 'Enabled' : 'Disabled'}
              </Label>
            </div>
          )}
        </CardFooter>
      </Card>
      <ApiKeyDialog 
        isOpen={isApiKeyDialogOpen}
        onClose={() => setApiKeyDialogOpen(false)}
        onConnect={handleApiKeyConnect}
        onDisconnect={handleDisconnect}
        serviceName={integration.name}
        fields={getFieldsForIntegration()}
        isConnected={integration.connected}
        existingCredentials={existingCredentials}
      />
    </>
  );
}
