import React from 'react';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

export default function PreparednessGauge({ score, zone }) {
  const getColor = (score) => {
    if (score >= 80) return { bg: 'bg-emerald-500', text: 'text-emerald-500', light: 'bg-emerald-50' };
    if (score >= 60) return { bg: 'bg-yellow-500', text: 'text-yellow-500', light: 'bg-yellow-50' };
    if (score >= 40) return { bg: 'bg-orange-500', text: 'text-orange-500', light: 'bg-orange-50' };
    return { bg: 'bg-red-500', text: 'text-red-500', light: 'bg-red-50' };
  };

  const getStatus = (score) => {
    if (score >= 80) return { label: 'Excellent', icon: CheckCircle2 };
    if (score >= 60) return { label: 'Good', icon: Shield };
    if (score >= 40) return { label: 'Fair', icon: AlertCircle };
    return { label: 'Poor', icon: XCircle };
  };

  const colors = getColor(score);
  const status = getStatus(score);
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`${colors.light} rounded-2xl p-5 border border-white/30`}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-slate-800 text-sm">Preparedness</h3>
          <p className="text-xs text-slate-500">{zone === 'All' ? 'City Avg' : zone}</p>
        </div>
        <StatusIcon className={`w-7 h-7 ${colors.text}`} />
      </div>

      <div className="relative h-4 bg-slate-200 rounded-full overflow-hidden mb-3">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`absolute h-full ${colors.bg} rounded-full`}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className={`text-3xl font-bold ${colors.text}`}>{score}%</span>
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${colors.bg} text-white`}>
          {status.label}
        </span>
      </div>
    </motion.div>
  );
}