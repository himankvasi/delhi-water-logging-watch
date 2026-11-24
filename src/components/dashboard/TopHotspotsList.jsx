import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ChevronRight, Droplets } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

const severityColors = {
  'Low': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Moderate': 'bg-amber-100 text-amber-800 border-amber-200',
  'High': 'bg-red-100 text-red-800 border-red-200',
  'Critical': 'bg-red-900 text-white border-red-900'
};

export default function TopHotspotsList({ hotspots, onHotspotClick }) {
  const topHotspots = [...hotspots]
    .sort((a, b) => {
      const severityOrder = { 'Critical': 0, 'High': 1, 'Moderate': 2, 'Low': 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    })
    .slice(0, 5);

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Droplets className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-slate-800 text-sm">Priority Hotspots</h3>
        </div>
        <span className="text-xs text-slate-500">Top 5</span>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {topHotspots.map((hotspot, index) => (
          <motion.div
            key={hotspot.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onHotspotClick(hotspot)}
            className="flex items-center justify-between p-2.5 rounded-lg bg-white/50 hover:bg-white/80 cursor-pointer transition-all group"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-6 h-6 rounded-full bg-slate-700/80 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                {index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800 group-hover:text-slate-900 text-sm truncate">
                  {hotspot.location_name}
                </p>
                <p className="text-xs text-slate-500 truncate">{hotspot.zone}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Badge className={`${severityColors[hotspot.severity]} border text-xs px-2 py-0.5`}>
                {hotspot.severity}
              </Badge>
              <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition-colors" />
            </div>
          </motion.div>
        ))}

        {topHotspots.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <MapPin className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p>No hotspots recorded</p>
          </div>
        )}
      </div>
    </div>
  );
}