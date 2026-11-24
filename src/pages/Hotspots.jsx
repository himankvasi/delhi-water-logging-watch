import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Plus, Search, Filter, AlertTriangle, 
  Droplets, Building2, Edit2, Trash2, Eye
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";

import HotspotDetailModal from '../components/dashboard/HotspotDetailModal';
import HotspotFormModal from '../components/forms/HotspotFormModal';

const ZONES = ['All', 'North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi'];
const SEVERITIES = ['All', 'Low', 'Moderate', 'High', 'Critical'];

const severityColors = {
  'Low': 'bg-emerald-100 text-emerald-800',
  'Moderate': 'bg-amber-100 text-amber-800',
  'High': 'bg-red-100 text-red-800',
  'Critical': 'bg-red-900 text-white'
};

export default function Hotspots() {
  const [searchTerm, setSearchTerm] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [editingHotspot, setEditingHotspot] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const queryClient = useQueryClient();

  const { data: hotspots = [], isLoading } = useQuery({
    queryKey: ['hotspots'],
    queryFn: () => base44.entities.WaterLoggingHotspot.list()
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.WaterLoggingHotspot.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotspots'] });
      setDeleteConfirm(null);
    }
  });

  const filteredHotspots = hotspots.filter(h => {
    const matchesSearch = h.location_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         h.ward.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesZone = zoneFilter === 'All' || h.zone === zoneFilter;
    const matchesSeverity = severityFilter === 'All' || h.severity === severityFilter;
    return matchesSearch && matchesZone && matchesSeverity;
  });

  const handleEdit = (hotspot) => {
    setEditingHotspot(hotspot);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setEditingHotspot(null);
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Water-Logging Hotspots</h1>
              <p className="text-slate-500">Manage and monitor all recorded hotspots</p>
            </div>
          </div>
          <Button 
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Hotspot
          </Button>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6"
        >
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[250px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by location or ward..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={zoneFilter} onValueChange={setZoneFilter}>
              <SelectTrigger className="w-[180px]">
                <Building2 className="w-4 h-4 mr-2 text-slate-400" />
                <SelectValue placeholder="Zone" />
              </SelectTrigger>
              <SelectContent>
                {ZONES.map(zone => (
                  <SelectItem key={zone} value={zone}>{zone}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-[180px]">
                <AlertTriangle className="w-4 h-4 mr-2 text-slate-400" />
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                {SEVERITIES.map(severity => (
                  <SelectItem key={severity} value={severity}>{severity}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Location</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Ward</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Water Depth</TableHead>
                <TableHead>Drainage</TableHead>
                <TableHead>Incidents</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    {Array(8).fill(0).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredHotspots.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <Droplets className="w-12 h-12 mx-auto text-slate-200 mb-3" />
                    <p className="text-slate-500">No hotspots found</p>
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {filteredHotspots.map((hotspot, index) => (
                    <motion.tr
                      key={hotspot.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <TableCell className="font-medium">{hotspot.location_name}</TableCell>
                      <TableCell>{hotspot.zone}</TableCell>
                      <TableCell>{hotspot.ward}</TableCell>
                      <TableCell>
                        <Badge className={severityColors[hotspot.severity]}>
                          {hotspot.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>{hotspot.avg_water_depth_cm ? `${hotspot.avg_water_depth_cm} cm` : '-'}</TableCell>
                      <TableCell>{hotspot.drainage_capacity || '-'}</TableCell>
                      <TableCell>{hotspot.incidents_last_year || '-'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedHotspot(hotspot)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(hotspot)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600"
                            onClick={() => setDeleteConfirm(hotspot)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </TableBody>
          </Table>
        </motion.div>

        {/* Summary Footer */}
        <div className="mt-4 text-sm text-slate-500 text-right">
          Showing {filteredHotspots.length} of {hotspots.length} hotspots
        </div>

        {/* Modals */}
        <HotspotDetailModal
          hotspot={selectedHotspot}
          open={!!selectedHotspot}
          onClose={() => setSelectedHotspot(null)}
        />

        <HotspotFormModal
          hotspot={editingHotspot}
          open={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditingHotspot(null);
          }}
        />

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Hotspot</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deleteConfirm?.location_name}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteMutation.mutate(deleteConfirm.id)}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}