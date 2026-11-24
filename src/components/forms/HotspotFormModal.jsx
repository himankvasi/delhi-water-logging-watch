import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Loader2, MapPin, Save } from 'lucide-react';

const ZONES = ['North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi', 'Cantonment'];
const SEVERITIES = ['Low', 'Moderate', 'High', 'Critical'];
const DRAINAGE_OPTIONS = ['Adequate', 'Insufficient', 'Poor', 'Critical'];
const ROAD_TYPES = ['Highway', 'Main Road', 'Internal Road', 'Market Area', 'Residential'];
const REMEDIATION_STATUS = ['Pending', 'In Progress', 'Completed', 'Scheduled'];

const initialForm = {
  location_name: '',
  ward: '',
  zone: '',
  latitude: '',
  longitude: '',
  severity: 'Moderate',
  avg_water_depth_cm: '',
  drainage_capacity: '',
  incidents_last_year: '',
  affected_population: '',
  road_type: '',
  last_incident_date: '',
  remediation_status: 'Pending',
  notes: ''
};

export default function HotspotFormModal({ hotspot, open, onClose }) {
  const [form, setForm] = useState(initialForm);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (hotspot) {
      setForm({
        ...initialForm,
        ...hotspot,
        latitude: hotspot.latitude?.toString() || '',
        longitude: hotspot.longitude?.toString() || '',
        avg_water_depth_cm: hotspot.avg_water_depth_cm?.toString() || '',
        incidents_last_year: hotspot.incidents_last_year?.toString() || '',
        affected_population: hotspot.affected_population?.toString() || ''
      });
    } else {
      setForm(initialForm);
    }
  }, [hotspot, open]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.WaterLoggingHotspot.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotspots'] });
      onClose();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.WaterLoggingHotspot.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotspots'] });
      onClose();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = {
      ...form,
      latitude: parseFloat(form.latitude),
      longitude: parseFloat(form.longitude),
      avg_water_depth_cm: form.avg_water_depth_cm ? parseFloat(form.avg_water_depth_cm) : undefined,
      incidents_last_year: form.incidents_last_year ? parseInt(form.incidents_last_year) : undefined,
      affected_population: form.affected_population ? parseInt(form.affected_population) : undefined
    };

    if (hotspot?.id) {
      updateMutation.mutate({ id: hotspot.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            {hotspot ? 'Edit Hotspot' : 'Add New Hotspot'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="location_name">Location Name *</Label>
              <Input
                id="location_name"
                value={form.location_name}
                onChange={(e) => setForm({ ...form, location_name: e.target.value })}
                placeholder="e.g., ITO Crossing"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="zone">Zone *</Label>
              <Select value={form.zone} onValueChange={(v) => setForm({ ...form, zone: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent>
                  {ZONES.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="ward">Ward *</Label>
              <Input
                id="ward"
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                placeholder="e.g., Ward 45"
                required
              />
            </div>
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="latitude">Latitude *</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                placeholder="28.6139"
                required
              />
            </div>
            <div>
              <Label htmlFor="longitude">Longitude *</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                placeholder="77.2090"
                required
              />
            </div>
          </div>

          {/* Severity & Drainage */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="severity">Severity *</Label>
              <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="drainage_capacity">Drainage Capacity</Label>
              <Select value={form.drainage_capacity} onValueChange={(v) => setForm({ ...form, drainage_capacity: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {DRAINAGE_OPTIONS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="avg_water_depth_cm">Avg Water Depth (cm)</Label>
              <Input
                id="avg_water_depth_cm"
                type="number"
                value={form.avg_water_depth_cm}
                onChange={(e) => setForm({ ...form, avg_water_depth_cm: e.target.value })}
                placeholder="30"
              />
            </div>
            <div>
              <Label htmlFor="incidents_last_year">Incidents (Last Year)</Label>
              <Input
                id="incidents_last_year"
                type="number"
                value={form.incidents_last_year}
                onChange={(e) => setForm({ ...form, incidents_last_year: e.target.value })}
                placeholder="12"
              />
            </div>
            <div>
              <Label htmlFor="affected_population">Affected Population</Label>
              <Input
                id="affected_population"
                type="number"
                value={form.affected_population}
                onChange={(e) => setForm({ ...form, affected_population: e.target.value })}
                placeholder="5000"
              />
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="road_type">Road Type</Label>
              <Select value={form.road_type} onValueChange={(v) => setForm({ ...form, road_type: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {ROAD_TYPES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="remediation_status">Remediation Status</Label>
              <Select value={form.remediation_status} onValueChange={(v) => setForm({ ...form, remediation_status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REMEDIATION_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="last_incident_date">Last Incident Date</Label>
            <Input
              id="last_incident_date"
              type="date"
              value={form.last_incident_date}
              onChange={(e) => setForm({ ...form, last_incident_date: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Additional observations or notes..."
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              {isLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {hotspot ? 'Update' : 'Create'} Hotspot
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}