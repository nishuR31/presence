import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Copy, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TOTPSetupProps {
  onClose: () => void;
}

export function TOTPSetup({ onClose }: TOTPSetupProps) {
  const { user, setupTOTP, verifyAndEnableTOTP, disableTOTP } = useAuth();
  const [secret, setSecret] = useState('');
  const [uri, setUri] = useState('');
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const isEnabling = !user?.totpEnabled;

  useEffect(() => {
    if (isEnabling) {
      const { secret, uri } = setupTOTP();
      setSecret(secret);
      setUri(uri);
    }
  }, [isEnabling, setupTOTP]);

  const copySecret = async () => {
    await navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isEnabling) {
      const result = await verifyAndEnableTOTP(code);
      if (result.success) {
        toast({ title: 'TOTP Enabled', description: 'Two-factor authentication is now active.' });
        onClose();
      } else {
        toast({ title: 'Error', description: result.error, variant: 'destructive' });
      }
    } else {
      const result = await disableTOTP(code);
      if (result.success) {
        toast({ title: 'TOTP Disabled', description: 'Two-factor authentication has been removed.' });
        onClose();
      } else {
        toast({ title: 'Error', description: result.error, variant: 'destructive' });
      }
    }

    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card p-6 w-full max-w-md fade-in">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold">
              {isEnabling ? 'Enable Two-Factor Auth' : 'Disable Two-Factor Auth'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-secondary/50 text-muted-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEnabling ? (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
            </p>

            {/* QR Code placeholder - using URI text for now */}
            <div className="bg-secondary/30 rounded-xl p-4">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-48 h-48 bg-white rounded-lg">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(uri)}`}
                    alt="TOTP QR Code"
                    className="w-44 h-44"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Or enter this secret manually:</Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-secondary/50 rounded-lg text-xs font-mono break-all">
                    {secret}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={copySecret}
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Enter the 6-digit code from your app</Label>
                <Input
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  required
                  maxLength={6}
                  className="bg-secondary/50 text-center text-2xl tracking-widest"
                />
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={isLoading || code.length !== 6}>
                  {isLoading ? 'Verifying...' : 'Enable TOTP'}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Enter a code from your authenticator app to disable two-factor authentication.
            </p>

            <div className="space-y-2">
              <Label htmlFor="code">Authenticator Code</Label>
              <Input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                required
                maxLength={6}
                className="bg-secondary/50 text-center text-2xl tracking-widest"
              />
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" variant="destructive" className="flex-1" disabled={isLoading || code.length !== 6}>
                {isLoading ? 'Verifying...' : 'Disable TOTP'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
