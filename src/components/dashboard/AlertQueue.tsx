import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';

// Define the type for an alert
type Alert = {
  id: string;
  created_at: string;
  tourist_name: string;
  severity: 'Critical' | 'High' | 'Moderate' | 'Low';
  alert_type: string;
  status: 'New' | 'Assigned' | 'Resolved';
  location: string | null;
  safety_score: number | null;
};

const severityVariantMap: { [key in Alert['severity']]: 'destructive' | 'secondary' | 'outline' | 'default' } = {
  Critical: 'destructive',
  High: 'destructive',
  Moderate: 'secondary',
  Low: 'outline',
};

const AlertQueue = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching alerts:', error);
        setError(error.message);
      } else {
        setAlerts(data as Alert[]);
      }
      setLoading(false);
    };

    fetchAlerts();
  }, []);

  if (loading) {
    return <p className="text-gray-400">Loading alerts...</p>;
  }

  if (error) {
    return <p className="text-red-400">Error loading alerts: {error}</p>;
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <h2 className="text-xl mb-4 font-bold">Alert Queue</h2>
      <Table>
        <TableHeader>
          <TableRow className="border-white/20 hover:bg-white/10">
            <TableHead className="text-white">Severity</TableHead>
            <TableHead className="text-white">Tourist</TableHead>
            <TableHead className="text-white">Alert Type</TableHead>
            <TableHead className="text-white">Status</TableHead>
            <TableHead className="text-white">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alerts.map((alert) => (
            <TableRow key={alert.id} className="border-white/10 hover:bg-white/5">
              <TableCell>
                <Badge variant={severityVariantMap[alert.severity]}>
                  {alert.severity}
                </Badge>
              </TableCell>
              <TableCell>{alert.tourist_name}</TableCell>
              <TableCell>{alert.alert_type}</TableCell>
              <TableCell>
                <Badge variant={alert.status === 'New' ? 'default' : 'outline'}>
                  {alert.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="icon">
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default AlertQueue;