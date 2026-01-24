import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventsApi, guestsApi, analyticsApi, Event, Guest, Analytics } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Clock, 
  Pencil, 
  Users, 
  Crown,
  CheckCircle,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: event, isLoading: isLoadingEvent } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventsApi.getById(id!),
  });

  const { data: guests = [] } = useQuery({
    queryKey: ['guests', id],
    queryFn: () => guestsApi.getByEvent(id!),
    enabled: !!id,
  });

  const { data: analytics } = useQuery({
    queryKey: ['analytics', id],
    queryFn: () => analyticsApi.getByEvent(id!),
    enabled: !!id,
  });

  // ------------------- Delete Event Mutation -------------------
  const deleteMutation = useMutation({
    mutationFn: () => eventsApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({ title: 'Event deleted successfully!' });
      navigate('/dashboard/events');
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to delete event',
        description: error.response?.data?.detail || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  if (isLoadingEvent) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-16">
        <h2 className="text-lg font-semibold text-foreground mb-2">Event not found</h2>
        <Button onClick={() => navigate('/dashboard/events')}>Back to Events</Button>
      </div>
    );
  }

  const isFinished = event.status === 'FINISHED';
  const vipGuests = guests.filter((g: Guest) => g.guest_type === 'VIP');

  const startDate = new Date(event.start_time);
  const endDate = new Date(event.end_time);

  const formattedDate = startDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedStartTime = startDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const formattedEndTime = endDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      {/* Event header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{event.name}</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isFinished ? 'bg-muted text-muted-foreground' : 'badge-success'
            }`}>
              {event.status}
            </span>
          </div>
          {event.description && (
            <p className="text-muted-foreground">{event.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          {!isFinished && (
            <Link to={`/dashboard/events/${id}/edit`}>
              <Button variant="outline">
                <Pencil className="w-4 h-4" />
                Edit Event
              </Button>
            </Link>
          )}
          {!isFinished && (
            <Button
              variant="destructive"
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this event?')) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                'Delete Event'
              )}
            </Button>
          )}
        </div>
      </div>

      {isFinished && (
        <div className="bg-muted/50 border border-border rounded-lg p-4 text-sm text-muted-foreground">
          This event has been marked as finished. No further RSVPs or check-ins are allowed.
        </div>
      )}

      {/* Event details */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-medium text-foreground">{formattedDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time</p>
                <p className="font-medium text-foreground">{formattedStartTime} - {formattedEndTime}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium text-foreground">{event.location}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats and quick actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{guests.length}</p>
                <p className="text-sm text-muted-foreground">Total Guests</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Crown className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{vipGuests.length}</p>
                <p className="text-sm text-muted-foreground">VIP Guests</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{analytics?.rsvp_yes || 0}</p>
                <p className="text-sm text-muted-foreground">RSVP Yes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-laminated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Users className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{analytics?.attendance_count || 0}</p>
                <p className="text-sm text-muted-foreground">Attended</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link to={`/dashboard/guests?event=${id}`}>
          <Button variant="outline">
            <Users className="w-4 h-4" />
            Manage Guests
          </Button>
        </Link>
        <Link to={`/dashboard/invitations?event=${id}`}>
          <Button variant="outline">Generate Invitations</Button>
        </Link>
        <Link to={`/dashboard/analytics?event=${id}`}>
          <Button variant="outline">View Analytics</Button>
        </Link>
        {!isFinished && (
          <Link to={`/dashboard/scanner?event=${id}`}>
            <Button>Start Scanning</Button>
          </Link>
        )}
      </div>

      {/* Recent guests */}
      <Card className="card-laminated">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Guests</CardTitle>
          <Link to={`/dashboard/guests?event=${id}`}>
            <Button variant="ghost" size="sm">View all</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {guests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No guests added yet
            </div>
          ) : (
            <div className="divide-y divide-border">
              {guests.slice(0, 5).map((guest: Guest) => (
                <div key={guest.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-sm font-medium text-muted-foreground">
                        {guest.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{guest.name}</p>
                      {guest.title && (
                        <p className="text-sm text-muted-foreground">{guest.title}</p>
                      )}
                    </div>
                  </div>
                  {guest.guest_type === 'VIP' && (
                    <span className="badge-vip">
                      <Crown className="w-3 h-3" />
                      VIP
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
