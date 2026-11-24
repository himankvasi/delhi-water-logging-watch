import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  Shield, Building2, Search, CheckCircle2, 
  XCircle, AlertCircle, Wrench, Users
} from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const ZONES = ['All', 'North', 'South', 'East', 'West', 'Central', 'North East', 'North West', 'South West', 'South East', 'Shahdara', 'New Delhi'];

const riskColors = {
  'Low': 'bg-emerald-100 text-emerald-800',
  'Medium': 'bg-amber-100 text-amber-800',
  'High': 'bg-orange-100 text-orange-800',
  'Very High': 'bg-red-100 text-red-800'
};

const getScoreColor = (score) => {
  if (score >= 80) return 'text-emerald-600';
  if (score >= 60) return 'text-amber-600';
  if (score >= 40) return 'text-orange-600';
  return 'text-red-600';
};

const getProgressColor = (score) => {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-amber-500';
  if (score >= 40) return 'bg-orange-500';
  return 'bg-red-500';
};

export default function Preparedness() {
  const [searchTerm, setSearchTerm] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');

  const { data: wards = [], isLoading } = useQuery({
    queryKey: ['preparedness'],
    queryFn: () => base44.entities.WardPreparedness.list()
  });

  const filteredWards = useMemo(() => {
    return wards.filter(w => {
      const matchesSearch = w.ward_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesZone = zoneFilter === 'All' || w.zone === zoneFilter;
      return matchesSearch && matchesZone;
    });
  }, [wards, searchTerm, zoneFilter]);

  const stats = useMemo(() => {
    const data = zoneFilter === 'All' ? wards : wards.filter(w => w.zone === zoneFilter);
    const avgScore = data.length > 0 
      ? Math.round(data.reduce((sum, w) => sum + w.preparedness_score, 0) / data.length)
      : 0;
    const totalPumps = data.reduce((sum, w) => sum + (w.pumps_total || 0), 0);
    const operationalPumps = data.reduce((sum, w) => sum + (w.pumps_operational || 0), 0);
    const desiltingComplete = data.filter(w => w.desilting_completed).length;
    const drainageCleaned = data.filter(w => w.drainage_cleaned).length;

    return { avgScore, totalPumps, operationalPumps, desiltingComplete, drainageCleaned, total: data.length };
  }, [wards, zoneFilter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Monsoon Preparedness</h1>
            <p className="text-slate-500">Ward-level assessment and readiness tracking</p>
          </div>
        </motion.div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
            <CardContent className="p-4">
              <p className="text-sm text-slate-500 mb-1">Avg Preparedness</p>
              <p className={`text-3xl font-bold ${getScoreColor(stats.avgScore)}`}>
                {stats.avgScore}%
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-slate-500 mb-1">Pumps Operational</p>
              <p className="text-3xl font-bold text-slate-900">
                {stats.operationalPumps}/{stats.totalPumps}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-slate-500 mb-1">Desilting Done</p>
              <p className="text-3xl font-bold text-slate-900">
                {stats.desiltingComplete}/{stats.total}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-slate-500 mb-1">Drainage Cleaned</p>
              <p className="text-3xl font-bold text-slate-900">
                {stats.drainageCleaned}/{stats.total}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-slate-500 mb-1">Total Wards</p>
              <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[250px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search ward..."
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
          </div>
        </div>

        {/* Ward Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))
          ) : filteredWards.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Shield className="w-12 h-12 mx-auto text-slate-200 mb-3" />
              <p className="text-slate-500">No wards found</p>
            </div>
          ) : (
            filteredWards.map((ward, index) => (
              <motion.div
                key={ward.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-all duration-300">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{ward.ward_name}</CardTitle>
                      <Badge className={riskColors[ward.risk_level]}>
                        {ward.risk_level} Risk
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">{ward.zone} Zone</p>
                  </CardHeader>
                  <CardContent>
                    {/* Score Progress */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-500">Preparedness Score</span>
                        <span className={`font-bold ${getScoreColor(ward.preparedness_score)}`}>
                          {ward.preparedness_score}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${ward.preparedness_score}%` }}
                          transition={{ duration: 0.8, delay: index * 0.05 }}
                          className={`h-full rounded-full ${getProgressColor(ward.preparedness_score)}`}
                        />
                      </div>
                    </div>

                    {/* Status Indicators */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        {ward.drainage_cleaned ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400" />
                        )}
                        <span className="text-slate-600">Drainage</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        {ward.desilting_completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400" />
                        )}
                        <span className="text-slate-600">Desilting</span>
                      </div>
                    </div>

                    {/* Pumps & Teams */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">
                          {ward.pumps_operational || 0}/{ward.pumps_total || 0} pumps
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">
                          {ward.emergency_teams_assigned || 0} teams
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}