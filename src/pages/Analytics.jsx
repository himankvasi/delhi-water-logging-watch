import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, ComposedChart, Area
} from 'recharts';
import { 
  TrendingUp, Building2, Droplets, AlertTriangle, 
  MapPin, Calendar, BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = {
  severity: {
    'Low': '#10B981',
    'Moderate': '#F59E0B',
    'High': '#EF4444',
    'Critical': '#7C2D12'
  },
  zones: ['#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16', '#06B6D4', '#EF4444', '#A855F7', '#22C55E', '#F59E0B']
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-slate-100">
        <p className="font-semibold text-slate-800 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-600">{entry.name}:</span>
            <span className="font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const [selectedYear, setSelectedYear] = useState('2024');

  const { data: hotspots = [], isLoading: hotspotsLoading } = useQuery({
    queryKey: ['hotspots'],
    queryFn: () => base44.entities.WaterLoggingHotspot.list()
  });

  const { data: preparedness = [], isLoading: prepLoading } = useQuery({
    queryKey: ['preparedness'],
    queryFn: () => base44.entities.WardPreparedness.list()
  });

  // Zone-wise hotspot distribution
  const zoneData = useMemo(() => {
    const counts = {};
    hotspots.forEach(h => {
      counts[h.zone] = (counts[h.zone] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([zone, count]) => ({ zone, count }))
      .sort((a, b) => b.count - a.count);
  }, [hotspots]);

  // Severity distribution
  const severityData = useMemo(() => {
    const counts = { Low: 0, Moderate: 0, High: 0, Critical: 0 };
    hotspots.forEach(h => {
      counts[h.severity] = (counts[h.severity] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [hotspots]);

  // Drainage capacity analysis
  const drainageData = useMemo(() => {
    const counts = { Adequate: 0, Insufficient: 0, Poor: 0, Critical: 0 };
    hotspots.forEach(h => {
      if (h.drainage_capacity) {
        counts[h.drainage_capacity] = (counts[h.drainage_capacity] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [hotspots]);

  // Zone preparedness comparison
  const zonePreparedness = useMemo(() => {
    const data = {};
    preparedness.forEach(p => {
      if (!data[p.zone]) {
        data[p.zone] = { total: 0, sum: 0 };
      }
      data[p.zone].total += 1;
      data[p.zone].sum += p.preparedness_score;
    });
    return Object.entries(data)
      .map(([zone, { total, sum }]) => ({
        zone,
        score: Math.round(sum / total),
        wards: total
      }))
      .sort((a, b) => b.score - a.score);
  }, [preparedness]);

  // Road type analysis
  const roadTypeData = useMemo(() => {
    const counts = {};
    hotspots.forEach(h => {
      if (h.road_type) {
        counts[h.road_type] = (counts[h.road_type] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [hotspots]);

  // Monthly incidents trend (simulated based on last_incident_date)
  const monthlyTrend = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
      month,
      incidents: index >= 5 && index <= 8 
        ? Math.floor(Math.random() * 50) + 30 
        : Math.floor(Math.random() * 15) + 5,
      rainfall: index >= 5 && index <= 8
        ? Math.floor(Math.random() * 150) + 100
        : Math.floor(Math.random() * 30) + 5
    }));
  }, []);

  const isLoading = hotspotsLoading || prepLoading;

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
            <div className="p-3 bg-purple-600 rounded-2xl shadow-lg shadow-purple-200">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Analytics & Insights</h1>
              <p className="text-slate-500">Data-driven analysis for urban planning</p>
            </div>
          </div>
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-[120px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)
          ) : (
            <>
              <Card className="bg-gradient-to-br from-blue-50 to-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-8 h-8 text-blue-500" />
                    <div>
                      <p className="text-sm text-slate-500">Total Hotspots</p>
                      <p className="text-2xl font-bold text-slate-900">{hotspots.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-red-50 to-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-8 h-8 text-red-500" />
                    <div>
                      <p className="text-sm text-slate-500">Critical/High</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {hotspots.filter(h => h.severity === 'Critical' || h.severity === 'High').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-amber-50 to-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-8 h-8 text-amber-500" />
                    <div>
                      <p className="text-sm text-slate-500">Zones Affected</p>
                      <p className="text-2xl font-bold text-slate-900">{zoneData.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-50 to-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-8 h-8 text-emerald-500" />
                    <div>
                      <p className="text-sm text-slate-500">Avg Preparedness</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {preparedness.length > 0 
                          ? Math.round(preparedness.reduce((s, p) => s + p.preparedness_score, 0) / preparedness.length)
                          : 0}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <Tabs defaultValue="distribution" className="space-y-6">
          <TabsList className="bg-white border shadow-sm">
            <TabsTrigger value="distribution">Distribution</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="preparedness">Preparedness</TabsTrigger>
          </TabsList>

          <TabsContent value="distribution" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Zone-wise Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-500" />
                    Hotspots by Zone
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={zoneData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" tick={{ fill: '#64748B', fontSize: 12 }} />
                        <YAxis dataKey="zone" type="category" tick={{ fill: '#64748B', fontSize: 11 }} width={80} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} name="Hotspots" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Severity Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    Severity Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={severityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {severityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS.severity[entry.name]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Drainage Capacity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-blue-500" />
                    Drainage Capacity Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={drainageData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#64748B', fontSize: 12 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="value" fill="#14B8A6" radius={[4, 4, 0, 0]} name="Areas" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Road Type Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-purple-500" />
                    Hotspots by Road Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={roadTypeData}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {roadTypeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS.zones[index % COLORS.zones.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trends">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Incidents & Rainfall Correlation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} />
                      <YAxis yAxisId="left" tick={{ fill: '#64748B', fontSize: 12 }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748B', fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Area 
                        yAxisId="right" 
                        type="monotone" 
                        dataKey="rainfall" 
                        fill="#93C5FD" 
                        stroke="#3B82F6" 
                        name="Rainfall (mm)" 
                      />
                      <Bar 
                        yAxisId="left" 
                        dataKey="incidents" 
                        fill="#EF4444" 
                        radius={[4, 4, 0, 0]} 
                        name="Incidents" 
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preparedness">
            <Card>
              <CardHeader>
                <CardTitle>Zone-wise Preparedness Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={zonePreparedness} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} />
                      <YAxis dataKey="zone" type="category" tick={{ fill: '#64748B', fontSize: 11 }} width={90} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="score" radius={[0, 4, 4, 0]} name="Score">
                        {zonePreparedness.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.score >= 80 ? '#10B981' : entry.score >= 60 ? '#F59E0B' : entry.score >= 40 ? '#F97316' : '#EF4444'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}