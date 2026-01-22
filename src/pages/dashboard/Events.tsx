import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { eventsApi, Event } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Plus, 
  Search, 
  Calendar, 
  MapPin, 
  Clock, 
  MoreVertical,
  Pencil,
  Trash2,
  Eye,
  Users
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

export default function Events() {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: eventsApi.getAll,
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

  const filteredEvents = events.filter((event: Event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeEvents = filteredEvents.filter((e: Event) => e.status === 'ACTIVE');
  const finishedEvents = filteredEvents.filter((e: Event) => e.status === 'FINISHED');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Events</h1>
          <p className="text-muted-foreground mt-1">Manage your events and track their status</p>
        </div>
        <Link to="/dashboard/events/new">
          <Button className="w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            Create Event
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Events list */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="h-48 skeleton" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <Card className="card-laminated">
          <CardContent className="py-16 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-1">
              {searchQuery ? 'No events found' : 'No events yet'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery 
                ? 'Try adjusting your search query'
                : 'Create your first event to get started'
              }
            </p>
            {!searchQuery && (
              <Link to="/dashboard/events/new">
                <Button size="sm">
                  <Plus className="w-4 h-4" />
                  Create Event
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* Active Events */}
          {activeEvents.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success" />
                Active Events ({activeEvents.length})
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeEvents.map((event: Event) => (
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

          {/* Finished Events */}
          {finishedEvents.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-muted-foreground" />
                Finished Events ({finishedEvents.length})
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {finishedEvents.map((event: Event) => (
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

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this event? This action cannot be undone and will remove all associated guests and invitations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EventCard({ 
  event, 
  onEdit, 
  onDelete, 
  onView 
}: { 
  event: Event; 
  onEdit: () => void; 
  onDelete: () => void;
  onView: () => void;
}) {
  const isFinished = event.status === 'FINISHED';

  return (
    <Card className={`card-laminated overflow-hidden ${isFinished ? 'opacity-75' : ''}`}>
      <CardContent className="p-0">
        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{event.name}</h3>
              {event.description && (
                <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{event.description}</p>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onView}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                {!isFinished && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Event
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={onDelete} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              {new Date(event.date).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              {event.time}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span className="truncate">{event.location}</span>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 bg-muted/30 border-t border-border flex items-center justify-between">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isFinished 
              ? 'bg-muted text-muted-foreground' 
              : 'badge-success'
          }`}>
            {event.status}
          </span>
          <Button variant="ghost" size="sm" onClick={onView}>
            View
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
