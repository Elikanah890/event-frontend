import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { guestsApi, eventsApi, invitationsApi, Guest, Event, Invitation } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Mail, Crown, Copy, ExternalLink, Loader2, QrCode, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { QRCodeSVG } from 'qrcode.react';
import { useToast } from '@/hooks/use-toast';

export default function Invitations() {
  const [searchParams, setSearchParams] = useSearchParams();
  const eventId = searchParams.get('event') || '';
  const [selectedInvitation, setSelectedInvitation] = useState<Invitation | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: events = [] } = useQuery({ queryKey: ['events'], queryFn: eventsApi.getAll });
  const { data: guests = [], isLoading } = useQuery({
    queryKey: ['guests', eventId],
    queryFn: () => guestsApi.getByEvent(eventId),
    enabled: !!eventId,
  });

  const selectedEvent = events.find((e: Event) => e.id === eventId);
  const baseUrl = window.location.origin;

  const generateMutation = useMutation({
    mutationFn: ({ guestId, eventId }: { guestId: string; eventId: string }) => 
      invitationsApi.create(guestId, eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests', eventId] });
      toast({ title: 'Invitation generated!' });
    },
    onError: (error: any) => {
      toast({ title: 'Failed to generate', description: error.response?.data?.detail, variant: 'destructive' });
    },
  });

  const copyLink = (token: string) => {
    navigator.clipboard.writeText(`${baseUrl}/invitation/${token}`);
    toast({ title: 'Link copied to clipboard!' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Invitations</h1>
        <p className="text-muted-foreground mt-1">Generate and manage digital invitations</p>
      </div>

      <Select value={eventId} onValueChange={(v) => setSearchParams({ event: v })}>
        <SelectTrigger className="w-full sm:w-64">
          <SelectValue placeholder="Select an event" />
        </SelectTrigger>
        <SelectContent>
          {events.map((e: Event) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
        </SelectContent>
      </Select>

      {!eventId ? (
        <Card className="card-laminated"><CardContent className="py-16 text-center">
          <Mail className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-semibold">Select an Event</h3>
          <p className="text-sm text-muted-foreground">Choose an event to manage invitations</p>
        </CardContent></Card>
      ) : isLoading ? (
        <Card className="card-laminated"><CardContent className="py-16"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></CardContent></Card>
      ) : guests.length === 0 ? (
        <Card className="card-laminated"><CardContent className="py-16 text-center">
          <Mail className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-semibold">No guests yet</h3>
          <p className="text-sm text-muted-foreground">Add guests first to generate invitations</p>
        </CardContent></Card>
      ) : (
        <Card className="card-laminated overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>RSVP</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {guests.map((guest: any) => (
                  <TableRow key={guest.id} className="table-row-hover">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                          <span className="text-sm font-medium">{guest.name.charAt(0)}</span>
                        </div>
                        <div><p className="font-medium">{guest.name}</p>{guest.title && <p className="text-sm text-muted-foreground">{guest.title}</p>}</div>
                      </div>
                    </TableCell>
                    <TableCell>{guest.guest_type === 'VIP' ? <span className="badge-vip"><Crown className="w-3 h-3" />VIP</span> : <span className="px-2.5 py-0.5 rounded-full text-xs bg-muted">Normal</span>}</TableCell>
                    <TableCell>
                      {guest.invitation ? (
                        guest.invitation.rsvp_status === 'YES' ? <span className="badge-success"><CheckCircle className="w-3 h-3" />Yes</span> :
                        guest.invitation.rsvp_status === 'NO' ? <span className="badge-destructive"><XCircle className="w-3 h-3" />No</span> :
                        <span className="badge-warning"><HelpCircle className="w-3 h-3" />Pending</span>
                      ) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {guest.invitation ? (
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="ghost" onClick={() => setSelectedInvitation(guest.invitation)}><QrCode className="w-4 h-4" /></Button>
                          <Button size="sm" variant="ghost" onClick={() => copyLink(guest.invitation.token)}><Copy className="w-4 h-4" /></Button>
                          <Button size="sm" variant="ghost" asChild><a href={`${baseUrl}/invitation/${guest.invitation.token}`} target="_blank"><ExternalLink className="w-4 h-4" /></a></Button>
                        </div>
                      ) : (
                        <Button size="sm" onClick={() => generateMutation.mutate({ guestId: guest.id, eventId })} disabled={generateMutation.isPending || selectedEvent?.status === 'FINISHED'}>
                          {generateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      <Dialog open={!!selectedInvitation} onOpenChange={() => setSelectedInvitation(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Invitation QR Code</DialogTitle></DialogHeader>
          {selectedInvitation && (
            <div className="flex flex-col items-center py-6">
              <div className="p-4 bg-white rounded-xl"><QRCodeSVG value={`${baseUrl}/invitation/${selectedInvitation.token}`} size={200} /></div>
              <p className="text-sm text-muted-foreground mt-4 text-center break-all">{`${baseUrl}/invitation/${selectedInvitation.token}`}</p>
              <Button className="mt-4" onClick={() => copyLink(selectedInvitation.token)}><Copy className="w-4 h-4" />Copy Link</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
