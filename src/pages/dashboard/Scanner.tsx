import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { eventsApi, attendanceApi, Event } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { QrCode, CheckCircle, XCircle, AlertCircle, Camera, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Html5Qrcode } from 'html5-qrcode';

export default function Scanner() {
  const [searchParams, setSearchParams] = useSearchParams();
  const eventId = searchParams.get('event') || '';
  const [manualToken, setManualToken] = useState('');
  const [scanResult, setScanResult] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const { toast } = useToast();

  const { data: events = [] } = useQuery({ queryKey: ['events'], queryFn: eventsApi.getAll });
  const selectedEvent = events.find((e: Event) => e.id === eventId);

  const processToken = async (token: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      await attendanceApi.scan(token);
      setScanResult({ type: 'success', message: 'Guest checked in successfully!' });
      toast({ title: 'Check-in successful!' });
    } catch (error: any) {
      const msg = error.response?.data?.detail || 'Scan failed';
      setScanResult({ type: 'error', message: msg });
      toast({ title: 'Check-in failed', description: msg, variant: 'destructive' });
    } finally {
      setIsProcessing(false);
      setManualToken('');
    }
  };

  const startScanner = async () => {
    try {
      scannerRef.current = new Html5Qrcode('qr-reader');
      await scannerRef.current.start({ facingMode: 'environment' }, { fps: 10, qrbox: 250 }, (text) => {
        const token = text.split('/').pop() || text;
        processToken(token);
      }, () => {});
      setIsScanning(true);
    } catch (err) {
      toast({ title: 'Camera error', description: 'Could not access camera', variant: 'destructive' });
    }
  };

  const stopScanner = () => {
    scannerRef.current?.stop().catch(() => {});
    setIsScanning(false);
  };

  useEffect(() => () => { scannerRef.current?.stop().catch(() => {}); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">QR Scanner</h1>
        <p className="text-muted-foreground mt-1">Scan guest invitations for check-in</p>
      </div>

      <Select value={eventId} onValueChange={(v) => setSearchParams({ event: v })}>
        <SelectTrigger className="w-full sm:w-64"><SelectValue placeholder="Select an event" /></SelectTrigger>
        <SelectContent>{events.filter((e: Event) => e.status === 'ACTIVE').map((e: Event) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
      </Select>

      {!eventId ? (
        <Card className="card-laminated"><CardContent className="py-16 text-center">
          <QrCode className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-semibold">Select an Active Event</h3>
          <p className="text-sm text-muted-foreground">Choose an event to start scanning</p>
        </CardContent></Card>
      ) : selectedEvent?.status === 'FINISHED' ? (
        <Card className="card-laminated"><CardContent className="py-16 text-center">
          <AlertCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-semibold">Event Finished</h3>
          <p className="text-sm text-muted-foreground">Scanning is disabled for finished events</p>
        </CardContent></Card>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="card-laminated">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Camera className="w-5 h-5" />Camera Scanner</h3>
              <div id="qr-reader" className="w-full aspect-square bg-muted rounded-lg overflow-hidden mb-4" />
              <Button onClick={isScanning ? stopScanner : startScanner} className="w-full" variant={isScanning ? 'outline' : 'default'}>
                {isScanning ? 'Stop Scanner' : 'Start Scanner'}
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="card-laminated">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Manual Entry</h3>
                <div className="flex gap-2">
                  <Input placeholder="Enter invitation token" value={manualToken} onChange={(e) => setManualToken(e.target.value)} />
                  <Button onClick={() => manualToken && processToken(manualToken)} disabled={!manualToken || isProcessing}>
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Check In'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {scanResult && (
              <Card className={`card-laminated border-2 ${scanResult.type === 'success' ? 'border-success' : scanResult.type === 'error' ? 'border-destructive' : 'border-warning'}`}>
                <CardContent className="p-6 text-center">
                  {scanResult.type === 'success' ? <CheckCircle className="w-16 h-16 text-success mx-auto mb-4" /> : <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />}
                  <p className="text-lg font-semibold">{scanResult.message}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
