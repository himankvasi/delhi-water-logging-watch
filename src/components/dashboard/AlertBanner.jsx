import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, CloudRain } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function AlertBanner({ criticalCount, onDismiss }) {
  if (criticalCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="bg-gradient-to-r from-red-600 to-red-500 text-white rounded-2xl p-4 mb-6 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Critical Alert</h3>
              <p className="text-red-100 text-sm">
                {criticalCount} critical water-logging hotspot{criticalCount > 1 ? 's' : ''} require{criticalCount === 1 ? 's' : ''} immediate attention
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="secondary" 
              size="sm" 
              className="bg-white/20 hover:bg-white/30 text-white border-0"
            >
              <CloudRain className="w-4 h-4 mr-2" />
              View All
            </Button>
            {onDismiss && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20"
                onClick={onDismiss}
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}