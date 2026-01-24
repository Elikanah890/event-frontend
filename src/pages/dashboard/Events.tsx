import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { eventsApi, Event } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Calendar, Clock, MapPin, MoreVertical, Pencil, Trash2, Eye, Users, Plus } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

export default function Events() {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ['events'],
    queryFn: async () => {
      try {
        return await eventsApi.getAll();
      } catch (err) {
        console.error('Failed to fetch events:', err);
        return [];
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eventsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({ title: 'Event deleted successfully' });
      setDeleteId(null);
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to delete event',
        description: error.response?.data?.detail || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const filteredEvents = events.filter((event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeEvents = filteredEvents.filter((e) => e.status === 'ACTIVE');
  const finishedEvents = filteredEvents.filter((e) => e.status === 'FINISHED');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Events</h1>
          <p className="text-muted-foreground mt-1">Manage your events and track their status</p>
        </div>
        <Link to="/dashboard/events/new">
          <Button className="w-full sm:w-auto">
            <Plus className="w-4 h-4" /> Create Event
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div>Loading events...</div>
      ) : filteredEvents.length === 0 ? (
        <div>No events available</div>
      ) : (
        <div className="space-y-8">
          {activeEvents.length > 0 && (
            <div>
              <h2>Active Events ({activeEvents.length})</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeEvents.map((event) => (
                  <EventCard 
                    key={event.id} 
                    event={event} 
                    onEdit={() => navigate(`/dashboard/events/${event.id}/edit`)}
                    onDelete={() => setDeleteId(event.id)}
                    onView={() => navigate(`/dashboard/events/${event.id}`)}
                  />
                ))}
              </div>
            </div>
          )}
          {finishedEvents.length > 0 && (
            <div>
              <h2>Finished Events ({finishedEvents.length})</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {finishedEvents.map((event) => (
                  <EventCard 
                    key={event.id} 
                    event={event} 
                    onEdit={() => navigate(`/dashboard/events/${event.id}/edit`)}
                    onDelete={() => setDeleteId(event.id)}
                    onView={() => navigate(`/dashboard/events/${event.id}`)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this event?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && deleteMutation.mutate(deleteId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EventCard({ event, onEdit, onDelete, onView }: { event: Event; onEdit: () => void; onDelete: () => void; onView: () => void }) {
  const isFinished = event.status === 'FINISHED';

  return (
    <Card className={`card-laminated overflow-hidden ${isFinished ? 'opacity-75' : ''}`}>
      <CardContent className="p-5">
        <h3>{event.name}</h3>
        <p>{event.location}</p>
      </CardContent>
    </Card>
  );
}
