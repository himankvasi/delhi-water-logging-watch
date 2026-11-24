import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { 
  Droplets, AlertTriangle, Shield, MapPin, 
  CloudRain, Users, Building2, TrendingUp, X
} from 'lucide-react';

import DelhiMap from '../components/map/DelhiMap';
import StatsCard from '../components/dashboard/StatsCard';
import ZoneSelector from '../components/dashboard/ZoneSelector';
import PreparednessGauge from '../components/dashboard/PreparednessGauge';
import RainfallChart from '../components/dashboard/RainfallChart';
import SeverityBreakdown from '../components/dashboard/SeverityBreakdown';
import HotspotDetailModal from '../components/dashboard/HotspotDetailModal';
import AlertBanner from '../components/dashboard/AlertBanner';
import TopHotspotsList from '../components/dashboard/TopHotspotsList';
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [selectedZone, setSelectedZone] = useState('All');
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [showAlert, setShowAlert] = useState(true);

  const { data: hotspots = [], isLoading: hotspotsLoading } = useQuery({
    queryKey: ['hotspots'],
    queryFn: () => base44.entities.WaterLoggingHotspot.list()
  });

  const { data: preparedness = [], isLoading: preparednessLoading } = useQuery({
    queryKey: ['preparedness'],
    queryFn: () => base44.entities.WardPreparedness.list()
  });

  const filteredHotspots = useMemo(() => {
    if (selectedZone === 'All') return hotspots;
    return hotspots.filter(h => h.zone === selectedZone);
  }, [hotspots, selectedZone]);

  const stats = useMemo(() => {
    const critical = filteredHotspots.filter(h => h.severity === 'Critical').length;
    const high = filteredHotspots.filter(h => h.severity === 'High').length;
    const affectedPop = filteredHotspots.reduce((sum, h) => sum + (h.affected_population || 0), 0);
    
    const zonePrep = selectedZone === 'All' 
      ? preparedness 
      : preparedness.filter(p => p.zone === selectedZone);
    
    const avgPreparedness = zonePrep.length > 0 
      ? Math.round(zonePrep.reduce((sum, p) => sum + p.preparedness_score, 0) / zonePrep.length)
      : 0;

    return { critical, high, affectedPop, avgPreparedness };
  }, [filteredHotspots, preparedness, selectedZone]);

  // Sample rainfall data
  const rainfallData = [
    { month: 'Jan', currentRainfall: 18, avgRainfall: 20 },
    { month: 'Feb', currentRainfall: 15, avgRainfall: 18 },
    { month: 'Mar', currentRainfall: 12, avgRainfall: 15 },
    { month: 'Apr', currentRainfall: 8, avgRainfall: 10 },
    { month: 'May', currentRainfall: 25, avgRainfall: 22 },
    { month: 'Jun', currentRainfall: 85, avgRainfall: 74 },
    { month: 'Jul', currentRainfall: 210, avgRainfall: 180 },
    { month: 'Aug', currentRainfall: 195, avgRainfall: 172 },
    { month: 'Sep', currentRainfall: 125, avgRainfall: 115 },
    { month: 'Oct', currentRainfall: 28, avgRainfall: 31 },
    { month: 'Nov', currentRainfall: 8, avgRainfall: 10 },
    { month: 'Dec', currentRainfall: 12, avgRainfall: 14 },
  ];

  const isLoading = hotspotsLoading || preparednessLoading;

  return (
    <div className="min-h-screen bg-[#3C3C3C]">
      {/* Minecraft-style Top Navbar */}
      <div className="bg-gradient-to-b from-[#8B8B8B] to-[#5A5A5A] border-b-4 border-black shadow-lg">
        <div className="max-w-[1920px] mx-auto px-4 py-3">
          {/* Header */}
          <div className="text-center mb-3">
            <h1 className="text-4xl font-bold text-white mb-1 tracking-wider" style={{ textShadow: '3px 3px 0px #000000' }}>
              DW-MAP
            </h1>
            <p className="text-[#FFFF55] text-sm font-semibold" style={{ textShadow: '2px 2px 0px #000000' }}>
              Delhi Water-logging Monitoring & Assessment Portal
            </p>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap gap-3 items-center justify-between bg-[#333333] border-4 border-black p-3 rounded-sm shadow-inner">
            {/* Zone Selector */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-white font-bold text-sm px-2 py-1 bg-[#555555] border-2 border-black">ZONE:</span>
              {['All', 'North', 'South', 'East', 'West', 'Central'].map((zone) => (
                <button
                  key={zone}
                  onClick={() => setSelectedZone(zone)}
                  className={`px-3 py-1 text-xs font-bold border-2 border-black transition-all ${
                    selectedZone === zone 
                      ? 'bg-[#55FF55] text-black shadow-md' 
                      : 'bg-[#8B8B8B] text-white hover:bg-[#AAAAAA]'
                  }`}
                  style={{ textShadow: selectedZone === zone ? 'none' : '1px 1px 0px #000000' }}
                >
                  {zone}
                </button>
              ))}
            </div>

            {/* Stats Display */}
            <div className="flex flex-wrap gap-3">
              {/* Total Hotspots */}
              <div className="bg-[#5555FF] border-4 border-[#0000AA] px-4 py-2 min-w-[140px]">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-[10px] text-white font-bold">HOTSPOTS</p>
                    <p className="text-2xl font-bold text-white" style={{ textShadow: '2px 2px 0px #000000' }}>{filteredHotspots.length}</p>
                  </div>
                </div>
              </div>

              {/* Critical Areas */}
              <div className="bg-[#FF5555] border-4 border-[#AA0000] px-4 py-2 min-w-[140px]">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-[10px] text-white font-bold">CRITICAL</p>
                    <p className="text-2xl font-bold text-white" style={{ textShadow: '2px 2px 0px #000000' }}>{stats.critical}</p>
                  </div>
                </div>
              </div>

              {/* High Risk */}
              <div className="bg-[#FFAA00] border-4 border-[#AA5500] px-4 py-2 min-w-[140px]">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-[10px] text-white font-bold">HIGH RISK</p>
                    <p className="text-2xl font-bold text-white" style={{ textShadow: '2px 2px 0px #000000' }}>{stats.high}</p>
                  </div>
                </div>
              </div>

              {/* Population */}
              <div className="bg-[#AA00AA] border-4 border-[#550055] px-4 py-2 min-w-[140px]">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-white" />
                  <div>
                    <p className="text-[10px] text-white font-bold">AFFECTED</p>
                    <p className="text-xl font-bold text-white" style={{ textShadow: '2px 2px 0px #000000' }}>{(stats.affectedPop / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              </div>

              {/* Preparedness Score */}
              <div className="bg-[#55FFFF] border-4 border-[#00AAAA] px-4 py-2 min-w-[140px]">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-black" />
                  <div>
                    <p className="text-[10px] text-black font-bold">READY</p>
                    <p className="text-2xl font-bold text-black">{stats.avgPreparedness || 72}%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Alert Banner */}
          {showAlert && stats.critical > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 bg-[#AA0000] border-4 border-black p-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-[#FFFF55]" />
                <div>
                  <p className="text-white font-bold text-sm" style={{ textShadow: '2px 2px 0px #000000' }}>
                    CRITICAL ALERT: {stats.critical} AREAS NEED IMMEDIATE ATTENTION!
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowAlert(false)}
                className="bg-[#555555] border-2 border-black px-2 py-1 hover:bg-[#777777]"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Full Map Container */}
      <div className="h-[calc(100vh-200px)] border-8 border-black">
        {isLoading ? (
          <Skeleton className="w-full h-full" />
        ) : (
          <DelhiMap
            hotspots={hotspots}
            selectedZone={selectedZone}
            onHotspotClick={setSelectedHotspot}
          />
        )}

      </div>

      {/* Bottom Charts - Minecraft Style */}
      <div className="max-w-[1920px] mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-b from-[#8B8B8B] to-[#5A5A5A] border-4 border-black p-4"
          >
            <RainfallChart data={rainfallData} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-b from-[#8B8B8B] to-[#5A5A5A] border-4 border-black p-4"
          >
            <SeverityBreakdown hotspots={filteredHotspots} />
          </motion.div>
        </div>
      </div>

      {/* Hotspot Detail Modal */}
      <HotspotDetailModal
        hotspot={selectedHotspot}
        open={!!selectedHotspot}
        onClose={() => setSelectedHotspot(null)}
      />
    </div>
  );
}