import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { eventsApi, analyticsApi, Event, Analytics } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, Users, Crown, CheckCircle, XCircle, HelpCircle, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#22c55e', '#ef4444', '#f59e0b'];

export default function AnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const eventId = searchParams.get('event') || '';

  const { data: events = [] } = useQuery({ queryKey: ['events'], queryFn: eventsApi.getAll });
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics', eventId],
    queryFn: () => analyticsApi.getByEvent(eventId),
    enabled: !!eventId,
  });

  const rsvpData = analytics ? [
    { name: 'Yes', value: analytics.rsvp_yes, color: COLORS[0] },
    { name: 'No', value: analytics.rsvp_no, color: COLORS[1] },
    { name: 'Pending', value: analytics.rsvp_pending, color: COLORS[2] },
  ] : [];

  const guestData = analytics ? [
    { name: 'VIP', count: analytics.vip_guests },
    { name: 'Normal', count: analytics.normal_guests },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-1">View event statistics and insights</p>
      </div>

      <Select value={eventId} onValueChange={(v) => setSearchParams({ event: v })}>
        <SelectTrigger className="w-full sm:w-64"><SelectValue placeholder="Select an event" /></SelectTrigger>
        <SelectContent>{events.map((e: Event) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
      </Select>

      {!eventId ? (
        <Card className="card-laminated"><CardContent className="py-16 text-center">
          <BarChart3 className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="font-semibold">Select an Event</h3>
          <p className="text-sm text-muted-foreground">Choose an event to view analytics</p>
        </CardContent></Card>
      ) : isLoading ? (
        <Card className="card-laminated"><CardContent className="py-16"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></CardContent></Card>
      ) : analytics ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Guests', value: analytics.total_guests, icon: Users, color: 'text-primary' },
              { label: 'VIP Guests', value: analytics.vip_guests, icon: Crown, color: 'text-amber-500' },
              { label: 'RSVP Yes', value: analytics.rsvp_yes, icon: CheckCircle, color: 'text-success' },
              { label: 'Attended', value: analytics.attendance_count, icon: Users, color: 'text-primary' },
            ].map((stat) => (
              <Card key={stat.label} className="card-laminated">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center`}>
                      <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="card-laminated">
              <CardHeader><CardTitle>RSVP Breakdown</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={rsvpData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} dataKey="value" label>
                        {rsvpData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-laminated">
              <CardHeader><CardTitle>Guest Types</CardTitle></CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer>
                    <BarChart data={guestData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(222 47% 14%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="card-laminated">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-foreground">{analytics.attendance_rate?.toFixed(1) || 0}%</p>
                <p className="text-muted-foreground">Attendance Rate</p>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
