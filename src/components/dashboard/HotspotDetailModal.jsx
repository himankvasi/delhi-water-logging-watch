import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, Droplets, AlertTriangle, Users, Calendar, 
  Wrench, Navigation, Building2, CheckCircle2
} from "lucide-react";
import { format } from 'date-fns';

const severityColors = {
  'Low': 'bg-emerald-100 text-emerald-800',
  'Moderate': 'bg-amber-100 text-amber-800',
  'High': 'bg-red-100 text-red-800',
  'Critical': 'bg-red-900 text-white'
};

const drainageColors = {
  'Adequate': 'bg-emerald-100 text-emerald-800',
  'Insufficient': 'bg-amber-100 text-amber-800',
  'Poor': 'bg-orange-100 text-orange-800',
  'Critical': 'bg-red-100 text-red-800'
};

const remediationColors = {
  'Pending': 'bg-slate-100 text-slate-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  'Completed': 'bg-emerald-100 text-emerald-800',
  'Scheduled': 'bg-purple-100 text-purple-800'
};

export default function HotspotDetailModal({ hotspot, open, onClose }) {
  if (!hotspot) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-xl">
            <MapPin className="w-6 h-6 text-slate-600" />
            {hotspot.location_name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge className={severityColors[hotspot.severity]}>
              <AlertTriangle className="w-3 h-3 mr-1" />
              {hotspot.severity} Severity
            </Badge>
            {hotspot.drainage_capacity && (
              <Badge className={drainageColors[hotspot.drainage_capacity]}>
                <Droplets className="w-3 h-3 mr-1" />
                Drainage: {hotspot.drainage_capacity}
              </Badge>
            )}
            {hotspot.remediation_status && (
              <Badge className={remediationColors[hotspot.remediation_status]}>
                <Wrench className="w-3 h-3 mr-1" />
                {hotspot.remediation_status}
              </Badge>
            )}
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50">
              <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                <Building2 className="w-4 h-4" />
                Zone
              </div>
              <p className="font-semibold text-slate-800">{hotspot.zone}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50">
              <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                <MapPin className="w-4 h-4" />
                Ward
              </div>
              <p className="font-semibold text-slate-800">{hotspot.ward}</p>
            </div>

            {hotspot.avg_water_depth_cm && (
              <div className="p-4 rounded-xl bg-blue-50">
                <div className="flex items-center gap-2 text-blue-600 text-sm mb-1">
                  <Droplets className="w-4 h-4" />
                  Avg Water Depth
                </div>
                <p className="font-semibold text-slate-800">{hotspot.avg_water_depth_cm} cm</p>
              </div>
            )}

            {hotspot.incidents_last_year && (
              <div className="p-4 rounded-xl bg-amber-50">
                <div className="flex items-center gap-2 text-amber-600 text-sm mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  Incidents (Last Year)
                </div>
                <p className="font-semibold text-slate-800">{hotspot.incidents_last_year}</p>
              </div>
            )}

            {hotspot.affected_population && (
              <div className="p-4 rounded-xl bg-purple-50">
                <div className="flex items-center gap-2 text-purple-600 text-sm mb-1">
                  <Users className="w-4 h-4" />
                  Affected Population
                </div>
                <p className="font-semibold text-slate-800">{hotspot.affected_population.toLocaleString()}</p>
              </div>
            )}

            {hotspot.road_type && (
              <div className="p-4 rounded-xl bg-slate-50">
                <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                  <Navigation className="w-4 h-4" />
                  Road Type
                </div>
                <p className="font-semibold text-slate-800">{hotspot.road_type}</p>
              </div>
            )}
          </div>

          {/* Last Incident */}
          {hotspot.last_incident_date && (
            <div className="p-4 rounded-xl bg-slate-50">
              <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                <Calendar className="w-4 h-4" />
                Last Incident Date
              </div>
              <p className="font-semibold text-slate-800">
                {format(new Date(hotspot.last_incident_date), 'PPP')}
              </p>
            </div>
          )}

          {/* Notes */}
          {hotspot.notes && (
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-sm text-slate-500 mb-1">Notes</p>
              <p className="text-slate-700">{hotspot.notes}</p>
            </div>
          )}

          {/* Coordinates */}
          <div className="p-4 rounded-xl bg-slate-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">GPS Coordinates</p>
              <p className="font-mono text-sm text-slate-700">
                {hotspot.latitude.toFixed(6)}, {hotspot.longitude.toFixed(6)}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`https://www.google.com/maps?q=${hotspot.latitude},${hotspot.longitude}`, '_blank')}
            >
              <Navigation className="w-4 h-4 mr-2" />
              Open in Maps
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}