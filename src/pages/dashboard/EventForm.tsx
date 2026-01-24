import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eventsApi, CreateEventData } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';

export default function EventForm() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [adminId, setAdminId] = useState<number>(0);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
  });

  // Fetch admin info
  useEffect(() => {
    api.get('/auth/me')
      .then((res) => setAdminId(res.data.id))
      .catch(() =>
        toast({ title: 'Error', description: 'Unable to fetch admin info', variant: 'destructive' })
      );
  }, []);

  // Fetch event if editing
  const { data: event, isLoading: isLoadingEvent } = useQuery({
    queryKey: ['event', id],
    queryFn: () => eventsApi.getById(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (event) {
      setFormData({
        name: event.name,
        description: event.description || '',
        location: event.location,
        startDate: event.start_time.split('T')[0],
        startTime: event.start_time.split('T')[1]?.substring(0, 5) || '',
        endDate: event.end_time.split('T')[0],
        endTime: event.end_time.split('T')[1]?.substring(0, 5) || '',
      });
      setAdminId(event.admin_id);
    }
  }, [event]);

  const buildISO = (date: string, time: string) =>
    date && time ? new Date(`${date}T${time}`).toISOString() : '';

  const createMutation = useMutation({
    mutationFn: (data: CreateEventData) => eventsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({ title: 'Event created successfully!' });
      navigate('/dashboard/events');
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to create event',
        description: error.response?.data?.detail || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateEventData) => eventsApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      toast({ title: 'Event updated successfully!' });
      navigate('/dashboard/events');
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to update event',
        description: error.response?.data?.detail || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  // New: Delete mutation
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const { name, location, startDate, startTime, endDate, endTime } = formData;
    if (!name || !location || !startDate || !startTime || !endDate || !endTime) {
      toast({ title: 'Validation Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    if (!adminId) {
      toast({ title: 'Error', description: 'Admin ID not set', variant: 'destructive' });
      return;
    }

    const payload: CreateEventData = {
      admin_id: adminId,
      name,
      description: formData.description,
      location,
      start_time: buildISO(startDate, startTime),
      end_time: buildISO(endDate, endTime),
    };

    isEditing ? updateMutation.mutate(payload) : createMutation.mutate(payload);
  };

  const isLoading = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  if (isEditing && isLoadingEvent) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Button variant="ghost" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </h1>
        <p className="text-muted-foreground mt-1">
          {isEditing ? 'Update event details' : 'Fill in the details for your new event'}
        </p>
      </div>

      <Card className="card-laminated">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Event Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={isLoading}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time *</Label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End Time *</Label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={isLoading}>
                Cancel
              </Button>
              {isEditing && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this event?')) {
                      deleteMutation.mutate();
                    }
                  }}
                  disabled={isLoading}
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
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    {isEditing ? 'Updating...' : 'Creating...'}
                  </>
                ) : isEditing ? 'Update Event' : 'Create Event'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
