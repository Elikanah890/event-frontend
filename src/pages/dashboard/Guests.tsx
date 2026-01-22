import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { guestsApi, eventsApi, invitationsApi, Guest, Event, CreateGuestData } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Plus, 
  Search, 
  Upload, 
  Crown, 
  MoreVertical,
  Mail,
  Trash2,
  Users,
  Loader2,
  Filter
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

export default function Guests() {
  const [searchParams, setSearchParams] = useSearchParams();
  const eventId = searchParams.get('event') || '';
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'VIP' | 'NORMAL'>('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: eventsApi.getAll,
  });

  const { data: guests = [], isLoading } = useQuery({
    queryKey: ['guests', eventId],
    queryFn: () => guestsApi.getByEvent(eventId),
    enabled: !!eventId,
  });

  const selectedEvent = events.find((e: Event) => e.id === eventId);
  const isFinished = selectedEvent?.status === 'FINISHED';

  const filteredGuests = guests.filter((guest: Guest) => {
    const matchesSearch = guest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'ALL' || guest.guest_type === filterType;
    return matchesSearch && matchesFilter;
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => guestsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests', eventId] });
      toast({ title: 'Guest removed successfully' });
      setDeleteId(null);
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to remove guest',
        description: error.response?.data?.detail || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const bulkUploadMutation = useMutation({
    mutationFn: (file: File) => guestsApi.bulkUpload(eventId, file),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['guests', eventId] });
      toast({ title: `${data.count || 'Multiple'} guests imported successfully` });
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to import guests',
        description: error.response?.data?.detail || 'Please check your CSV format',
        variant: 'destructive',
      });
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      bulkUploadMutation.mutate(file);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Guests</h1>
          <p className="text-muted-foreground mt-1">Manage guest lists for your events</p>
        </div>
        {eventId && !isFinished && (
          <div className="flex gap-3">
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              className="hidden"
              onChange={handleFileUpload}
            />
            <Button 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
              disabled={bulkUploadMutation.isPending}
            >
              {bulkUploadMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              Bulk Import
            </Button>
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4" />
                  Add Guest
                </Button>
              </DialogTrigger>
              <AddGuestDialog 
                eventId={eventId} 
                onClose={() => setIsAddOpen(false)} 
              />
            </Dialog>
          </div>
        )}
      </div>

      {/* Event selector */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-64">
          <Select 
            value={eventId} 
            onValueChange={(value) => setSearchParams({ event: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select an event" />
            </SelectTrigger>
            <SelectContent>
              {events.map((event: Event) => (
                <SelectItem key={event.id} value={event.id}>
                  {event.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {eventId && (
          <>
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search guests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
              <SelectTrigger className="w-full sm:w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Guests</SelectItem>
                <SelectItem value="VIP">VIP Only</SelectItem>
                <SelectItem value="NORMAL">Normal Only</SelectItem>
              </SelectContent>
            </Select>
          </>
        )}
      </div>

      {/* Content */}
      {!eventId ? (
        <Card className="card-laminated">
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-1">Select an Event</h3>
            <p className="text-sm text-muted-foreground">
              Choose an event to view and manage its guest list
            </p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <Card className="card-laminated">
          <CardContent className="py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          </CardContent>
        </Card>
      ) : filteredGuests.length === 0 ? (
        <Card className="card-laminated">
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-1">
              {searchQuery || filterType !== 'ALL' ? 'No guests found' : 'No guests yet'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery || filterType !== 'ALL'
                ? 'Try adjusting your filters'
                : 'Add guests to this event to get started'
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-laminated overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="hidden md:table-cell">Contact</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGuests.map((guest: Guest) => (
                  <TableRow key={guest.id} className="table-row-hover">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium text-muted-foreground">
                            {guest.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{guest.name}</p>
                          <p className="text-sm text-muted-foreground sm:hidden">{guest.title}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                      {guest.title || '-'}
                    </TableCell>
                    <TableCell>
                      {guest.guest_type === 'VIP' ? (
                        <span className="badge-vip">
                          <Crown className="w-3 h-3" />
                          VIP
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                          Normal
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {guest.email || guest.contact || '-'}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={() => setDeleteId(guest.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* Stats */}
      {eventId && guests.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="card-laminated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{guests.length}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="card-laminated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-500">
                {guests.filter((g: Guest) => g.guest_type === 'VIP').length}
              </p>
              <p className="text-sm text-muted-foreground">VIP</p>
            </CardContent>
          </Card>
          <Card className="card-laminated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-foreground">
                {guests.filter((g: Guest) => g.guest_type === 'NORMAL').length}
              </p>
              <p className="text-sm text-muted-foreground">Normal</p>
            </CardContent>
          </Card>
          <Card className="card-laminated">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{filteredGuests.length}</p>
              <p className="text-sm text-muted-foreground">Showing</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Guest</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this guest? This will also delete their invitation.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function AddGuestDialog({ eventId, onClose }: { eventId: string; onClose: () => void }) {
  const [formData, setFormData] = useState<Omit<CreateGuestData, 'event_id'>>({
    name: '',
    title: '',
    guest_type: 'NORMAL',
    email: '',
    contact: '',
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: (data: CreateGuestData) => guestsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guests', eventId] });
      toast({ title: 'Guest added successfully!' });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to add guest',
        description: error.response?.data?.detail || 'Please try again',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast({
        title: 'Validation Error',
        description: 'Guest name is required',
        variant: 'destructive',
      });
      return;
    }
    createMutation.mutate({ ...formData, event_id: eventId });
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Add Guest</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            placeholder="John Doe"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="CEO, Director, etc."
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label>Guest Type</Label>
          <Select 
            value={formData.guest_type} 
            onValueChange={(v: 'VIP' | 'NORMAL') => setFormData({ ...formData, guest_type: v })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NORMAL">Normal</SelectItem>
              <SelectItem value="VIP">VIP</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="guest@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact">Phone</Label>
          <Input
            id="contact"
            placeholder="+1 234 567 890"
            value={formData.contact}
            onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={createMutation.isPending} className="flex-1">
            {createMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Add Guest'
            )}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
