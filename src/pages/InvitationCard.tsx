import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { invitationsApi, rsvpApi, Invitation } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, Clock, Crown, CheckCircle, XCircle, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function InvitationCard() {
  const { token } = useParams();
  const [hasResponded, setHasResponded] = useState(false);
  const { toast } = useToast();

  const { data: invitation, isLoading, error } = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => invitationsApi.getByToken(token!),
    enabled: !!token,
  });

  const rsvpMutation = useMutation({
    mutationFn: (status: 'YES' | 'NO') => rsvpApi.submit(token!, status),
    onSuccess: () => {
      setHasResponded(true);
      toast({ title: 'Response submitted!' });
    },
    onError: (err: any) => {
      toast({ title: 'Failed to submit', description: err.response?.data?.detail, variant: 'destructive' });
    },
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (error || !invitation) return <div className="min-h-screen flex items-center justify-center bg-background"><Card className="card-laminated p-8 text-center"><XCircle className="w-12 h-12 text-destructive mx-auto mb-4" /><h2 className="font-semibold text-lg">Invalid Invitation</h2><p className="text-muted-foreground">This invitation link is invalid or expired.</p></Card></div>;

  const { guest, event } = invitation;
  const isVip = guest?.guest_type === 'VIP';
  const alreadyResponded = invitation.rsvp_status !== 'PENDING' || hasResponded;
  const eventFinished = event?.status === 'FINISHED';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="invitation-card">
          {isVip && <div className="absolute top-4 right-4 badge-vip animate-pulse-vip"><Crown className="w-3 h-3" />VIP</div>}
          
          <div className="hero-gradient p-8 text-center text-white">
            <div className="flex items-center justify-center gap-2 mb-4"><Sparkles className="w-6 h-6" /><span className="font-semibold">EventFlow</span></div>
            <h1 className="text-2xl font-bold mb-2">You're Invited!</h1>
            <p className="text-white/80">{event?.name}</p>
          </div>

          <div className="p-8 space-y-6">
            <div className="text-center">
              <p className="text-muted-foreground text-sm">Guest</p>
              <h2 className="text-xl font-bold text-foreground">{guest?.name}</h2>
              {guest?.title && <p className="text-muted-foreground">{guest.title}</p>}
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-muted-foreground"><Calendar className="w-5 h-5" /><span>{event?.date && new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
              <div className="flex items-center gap-3 text-muted-foreground"><Clock className="w-5 h-5" /><span>{event?.time}</span></div>
              <div className="flex items-center gap-3 text-muted-foreground"><MapPin className="w-5 h-5" /><span>{event?.location}</span></div>
            </div>

            <div className="flex justify-center p-4 bg-white rounded-xl border"><QRCodeSVG value={`${window.location.origin}/invitation/${token}`} size={160} /></div>

            {eventFinished ? (
              <div className="text-center p-4 bg-muted rounded-lg"><p className="text-muted-foreground">This event has ended</p></div>
            ) : alreadyResponded ? (
              <div className="text-center p-4 bg-muted rounded-lg">
                <CheckCircle className="w-8 h-8 text-success mx-auto mb-2" />
                <p className="font-medium">Response: {invitation.rsvp_status}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-center text-sm text-muted-foreground">Will you attend?</p>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="success" size="lg" onClick={() => rsvpMutation.mutate('YES')} disabled={rsvpMutation.isPending}><CheckCircle className="w-5 h-5" />Yes</Button>
                  <Button variant="outline" size="lg" onClick={() => rsvpMutation.mutate('NO')} disabled={rsvpMutation.isPending}><XCircle className="w-5 h-5" />No</Button>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="text-center text-white/40 text-xs mt-4">Powered by EventFlow</p>
      </div>
    </div>
  );
}
