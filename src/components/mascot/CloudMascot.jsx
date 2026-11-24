import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, HelpCircle, Home, MapPin, AlertTriangle, BarChart3, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation, Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const pageGuides = {
  '/': {
    title: "Welcome to DW-MAP! 🌧️",
    message: "I'm Cloudy, your guide! Here you can see all water-logging hotspots across Delhi. Click on any marker to see details, or use the filters to find specific zones.",
    tips: [
      "🗺️ Click on map markers for hotspot details",
      "🎯 Use zone filters to focus on specific areas",
      "📊 Check the charts below for rainfall patterns"
    ]
  },
  '/ReportWaterLogging': {
    title: "Report an Issue 📝",
    message: "Help us keep Delhi safe! Fill out the form to report water-logging in your area. Don't forget to add photos if possible!",
    tips: [
      "📍 Use GPS to get exact location",
      "📸 Add photos for faster response",
      "📞 Authority contacts are on the right"
    ]
  },
  '/CitizenReports': {
    title: "Track Your Reports 📋",
    message: "Here you can see all citizen reports and their status. Use filters to find specific reports or check the progress of your submissions.",
    tips: [
      "🔍 Search by location or reporter name",
      "📊 Filter by status and severity",
      "👁️ Click on any report for full details"
    ]
  },
  '/Hotspots': {
    title: "Water-Logging Hotspots 🚨",
    message: "These are the most vulnerable areas in Delhi. Track remediation status and severity levels for each location.",
    tips: [
      "🔴 Red = Critical priority",
      "🔧 Check remediation status",
      "📍 Click for detailed location info"
    ]
  },
  '/Preparedness': {
    title: "Monsoon Preparedness 🛡️",
    message: "Check how ready each ward is for the monsoon season. Higher scores mean better preparedness!",
    tips: [
      "💯 Score above 80 is excellent",
      "🚰 Check drainage and pump status",
      "🚨 Red wards need urgent attention"
    ]
  },
  '/Analytics': {
    title: "Analytics & Insights 📊",
    message: "Dive deep into the data! See patterns, trends, and statistics about water-logging across Delhi.",
    tips: [
      "📈 Check rainfall trends by zone",
      "🎯 Analyze severity distribution",
      "📅 Compare different time periods"
    ]
  }
};

export default function CloudMascot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasShownWelcome, setHasShownWelcome] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const location = useLocation();

  const currentGuide = pageGuides[location.pathname] || pageGuides['/'];

  // Show welcome message on first visit
  useEffect(() => {
    if (!hasShownWelcome) {
      setTimeout(() => setIsOpen(true), 1000);
      setHasShownWelcome(true);
    }
  }, [hasShownWelcome]);

  return (
    <>
      {/* Mascot Button */}
      <motion.div
        drag
        dragMomentum={false}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setTimeout(() => setIsDragging(false), 100)}
        onDrag={(e, info) => setPosition({ x: info.point.x, y: info.point.y })}
        className="fixed bottom-6 right-6 z-[9999] cursor-move"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <button
          onClick={() => !isDragging && setIsOpen(!isOpen)}
          className="relative group"
        >
          {/* Cloud Body with 3D effect */}
          <div className="relative w-32 h-32">
            {/* Shadow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-4 bg-black/30 rounded-full blur-lg" />
            
            {/* Main Cloud */}
            <motion.div
              animate={{
                y: [0, -8, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="relative"
            >
              {/* Cloud body - 3D layers */}
              <div className="absolute inset-0">
                {/* Back layer */}
                <div className="absolute top-3 left-3 right-3 bottom-3 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full blur-md opacity-70" />
                {/* Middle layer */}
                <div className="absolute top-2 left-2 right-2 bottom-2 bg-gradient-to-br from-sky-400 to-blue-500 rounded-full opacity-90" />
                {/* Front layer */}
                <div className="absolute inset-0 bg-gradient-to-br from-white via-sky-200 to-blue-300 rounded-full shadow-2xl border-4 border-white/50" />
                
                {/* Cloud bumps for 3D effect */}
                <div className="absolute -top-3 left-8 w-14 h-14 bg-gradient-to-br from-white to-sky-200 rounded-full shadow-lg border-2 border-white/30" />
                <div className="absolute -top-2 right-6 w-12 h-12 bg-gradient-to-br from-white to-sky-200 rounded-full shadow-lg border-2 border-white/30" />
                <div className="absolute top-2 left-2 w-10 h-10 bg-gradient-to-br from-white to-sky-100 rounded-full shadow-md" />
              </div>

              {/* Face */}
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Eyes */}
                <div className="absolute top-10 left-9 flex gap-3">
                  <motion.div
                    animate={{ scaleY: [1, 0.1, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-3 h-5 bg-slate-900 rounded-full shadow-sm"
                  />
                  <motion.div
                    animate={{ scaleY: [1, 0.1, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-3 h-5 bg-slate-900 rounded-full shadow-sm"
                  />
                </div>
                {/* Smile */}
                <div className="absolute top-18 left-1/2 -translate-x-1/2 w-10 h-5 border-b-3 border-slate-900 rounded-full" />
                {/* Rosy cheeks */}
                <div className="absolute top-16 left-4 w-5 h-4 bg-pink-400 rounded-full opacity-70" />
                <div className="absolute top-16 right-4 w-5 h-4 bg-pink-400 rounded-full opacity-70" />
              </div>

              {/* Arms */}
              <motion.div
                animate={{ rotate: [0, 15, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -left-5 top-14 w-14 h-4 bg-gradient-to-r from-white to-sky-200 rounded-full shadow-lg origin-right border-2 border-white/30"
              >
                <div className="absolute -left-3 -top-2 w-7 h-7 bg-gradient-to-br from-white to-sky-200 rounded-full shadow-lg border-2 border-white/30" />
              </motion.div>
              <motion.div
                animate={{ rotate: [0, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -right-5 top-14 w-14 h-4 bg-gradient-to-l from-white to-sky-200 rounded-full shadow-lg origin-left border-2 border-white/30"
              >
                <div className="absolute -right-3 -top-2 w-7 h-7 bg-gradient-to-br from-white to-sky-200 rounded-full shadow-lg border-2 border-white/30" />
              </motion.div>

              {/* Legs */}
              <div className="absolute -bottom-6 left-9 w-3 h-10 bg-gradient-to-b from-sky-200 to-white rounded-full shadow-lg border-2 border-white/30">
                <div className="absolute -bottom-1 -left-2 w-6 h-5 bg-gradient-to-br from-white to-sky-200 rounded-full shadow-md border-2 border-white/30" />
              </div>
              <div className="absolute -bottom-6 right-9 w-3 h-10 bg-gradient-to-b from-sky-200 to-white rounded-full shadow-lg border-2 border-white/30">
                <div className="absolute -bottom-1 -right-2 w-6 h-5 bg-gradient-to-br from-white to-sky-200 rounded-full shadow-md border-2 border-white/30" />
              </div>
            </motion.div>
          </div>

          {/* Pulsing notification dot */}
          {!isOpen && (
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg"
            />
          )}
        </button>
      </motion.div>

      {/* Help Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1, x: position.x ? position.x - (typeof window !== 'undefined' ? window.innerWidth : 0) + 24 : 0, y: position.y ? position.y - (typeof window !== 'undefined' ? window.innerHeight : 0) + 24 : 0 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-40 right-6 w-96 bg-white rounded-2xl shadow-2xl z-[9998] border-4 border-sky-200"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-sky-400 to-blue-500 p-4 rounded-t-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md">
                  <span className="text-2xl">☁️</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">{currentGuide.title}</h3>
                  <p className="text-sky-100 text-xs">Your friendly guide</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
              <p className="text-slate-700">{currentGuide.message}</p>

              {/* Tips */}
              <div className="bg-sky-50 rounded-xl p-3 space-y-2">
                <p className="font-semibold text-slate-800 text-sm">💡 Quick Tips:</p>
                {currentGuide.tips.map((tip, idx) => (
                  <p key={idx} className="text-sm text-slate-600 pl-2">
                    {tip}
                  </p>
                ))}
              </div>

              {/* Quick Navigation */}
              <div className="border-t pt-3">
                <p className="font-semibold text-slate-800 text-sm mb-2">🚀 Quick Navigation:</p>
                <div className="grid grid-cols-3 gap-2">
                  <Link to={createPageUrl('Dashboard')} onClick={() => setIsOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">
                      <Home className="w-3 h-3 mr-1" />
                      Home
                    </Button>
                  </Link>
                  <Link to={createPageUrl('ReportWaterLogging')} onClick={() => setIsOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Report
                    </Button>
                  </Link>
                  <Link to={createPageUrl('Analytics')} onClick={() => setIsOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">
                      <BarChart3 className="w-3 h-3 mr-1" />
                      Stats
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Speech bubble tail */}
            <div className="absolute -bottom-3 right-12 w-6 h-6 bg-white transform rotate-45 border-r-4 border-b-4 border-sky-200" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}