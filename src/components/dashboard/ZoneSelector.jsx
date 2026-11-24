import React from 'react';
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { motion } from 'framer-motion';

const ZONES = [
  'All', 'North', 'South', 'East', 'West', 'Central', 
  'North East', 'North West', 'South West', 'South East', 
  'Shahdara', 'New Delhi'
];

export default function ZoneSelector({ selectedZone, onZoneChange }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-5 h-5 text-slate-600" />
        <h3 className="font-semibold text-slate-800">Select Zone</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {ZONES.map((zone) => (
          <motion.div key={zone} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant={selectedZone === zone ? "default" : "outline"}
              size="sm"
              onClick={() => onZoneChange(zone)}
              className={`rounded-full transition-all ${
                selectedZone === zone 
                  ? 'bg-slate-900 text-white shadow-md' 
                  : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              {zone}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}