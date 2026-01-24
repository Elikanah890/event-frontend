import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { eventsApi } from '@/lib/api';
import type { Event } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, Mail, TrendingUp, Plus, ArrowRight, CheckCircle, Clock } from 'lucide-react';

export default function DashboardHome() {
  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ['events'],
    queryFn: eventsApi.getAll,
  });

  const activeEvents = events.filter((e) => e.status === 'ACTIVE');
  const finishedEvents = events.filter((e) => e.status === 'FINISHED');

  const stats = [
    { name: 'Total Events', value: events.length, icon: Calendar, color: 'text-primary', bg: 'bg-primary/10' },
    { name: 'Active Events', value: activeEvents.length, icon: Clock, color: 'text-success', bg: 'bg-success/10' },
    { name: 'Completed', value: finishedEvents.length, icon: CheckCircle, color: 'text-muted-foreground', bg: 'bg-muted' },
  ];

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const formatTimeRange = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    return `${s.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${e.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome to your event management dashboard</p>
        </div>
        <Link to="/dashboard/events/new">
          <Button className="w-full sm:w-auto">
            <Plus className="w-4 h-4" /> Create Event
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="card-laminated">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.name}</p>
                <p className="text-2xl font-bold text-foreground">{isLoading ? '...' : stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Manage Events', description: 'Create and edit events', icon: Calendar, href: '/dashboard/events' },
          { title: 'Guest Lists', description: 'Add and manage guests', icon: Users, href: '/dashboard/guests' },
          { title: 'Invitations', description: 'Generate QR invitations', icon: Mail, href: '/dashboard/invitations' },
          { title: 'Analytics', description: 'View event statistics', icon: TrendingUp, href: '/dashboard/analytics' },
        ].map((action) => (
          <Link key={action.title} to={action.href}>
            <Card className="card-laminated h-full group cursor-pointer">
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-colors">
                  <action.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                  {action.title}
                  <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Events */}
      <Card className="card-laminated">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold">Recent Events</CardTitle>
          <Link to="/dashboard/events">
            <Button variant="ghost" size="sm">
              View all
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 skeleton" />)}</div>
          ) : events.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="font-medium text-foreground mb-1">No events yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Create your first event to get started</p>
              <Link to="/dashboard/events/new">
                <Button size="sm"><Plus className="w-4 h-4" /> Create Event</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {events.slice(0, 5).map((event) => (
                <Link
                  key={event.id}
                  to={`/dashboard/events/${event.id}`}
                  className="flex items-center justify-between py-4 hover:bg-muted/30 -mx-4 px-4 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{event.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(event.start_time)} • {formatTimeRange(event.start_time, event.end_time)} • {event.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      event.status === 'ACTIVE' ? 'badge-success' : 'bg-muted text-muted-foreground'
                    }`}>{event.status}</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
