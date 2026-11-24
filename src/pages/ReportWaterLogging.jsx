import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle, Phone, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import ReportForm from "../components/report/ReportForm";
import AuthorityContactCard from "../components/report/AuthorityContactCard";

export default function ReportWaterLogging() {
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedZone, setSelectedZone] = useState(null);

  const { data: authorities = [] } = useQuery({
    queryKey: ["authorities"],
    queryFn: () => base44.entities.AuthorityContact.list(),
  });

  // Filter authorities based on selected zone or show "All" zones
  const relevantAuthorities = selectedZone
    ? authorities.filter(
        (auth) => auth.zone === selectedZone || auth.zone === "All"
      )
    : authorities.filter((auth) => auth.zone === "All");

  const handleSubmitSuccess = () => {
    setShowSuccess(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setShowSuccess(false), 5000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg shadow-blue-200">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Report Water-Logging
              </h1>
              <p className="text-slate-600">
                Help us identify and resolve water-logging issues in your area
              </p>
            </div>
          </div>
        </motion.div>

        {/* Success Alert */}
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <AlertTitle className="text-green-900">
                Report Submitted Successfully!
              </AlertTitle>
              <AlertDescription className="text-green-800">
                Your water-logging report has been received. The concerned
                authorities will be notified shortly. Thank you for helping make
                Delhi safer.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Information Alert */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Alert className="border-blue-200 bg-blue-50">
            <Info className="h-5 w-5 text-blue-600" />
            <AlertTitle className="text-blue-900">
              Quick Response System
            </AlertTitle>
            <AlertDescription className="text-blue-800">
              After submitting your report, relevant authority contacts will be
              displayed below. You can directly call or email them for urgent
              matters.
            </AlertDescription>
          </Alert>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Report Form - Takes 2 columns */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <ReportForm
              onSubmitSuccess={handleSubmitSuccess}
              onZoneChange={setSelectedZone}
            />
          </motion.div>

          {/* Authority Contacts - Takes 1 column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-6 space-y-4">
              <div className="bg-white rounded-xl p-4 border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <Phone className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-slate-900">
                    Contact Authorities
                  </h3>
                </div>

                {relevantAuthorities.length > 0 ? (
                  <div className="space-y-3">
                    {relevantAuthorities.map((authority) => (
                      <AuthorityContactCard
                        key={authority.id}
                        authority={authority}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Phone className="w-12 h-12 mx-auto text-slate-200 mb-3" />
                    <p className="text-slate-500 text-sm">
                      {selectedZone
                        ? "No authorities found for this zone"
                        : "Select a zone in the form to see relevant contacts"}
                    </p>
                  </div>
                )}
              </div>

              {/* Emergency Helpline */}
              <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-4 text-white shadow-lg">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Emergency Helpline
                </h4>
                <p className="text-sm mb-3 text-red-100">
                  For immediate emergency assistance
                </p>
                <a
                  href="tel:1916"
                  className="block w-full bg-white text-red-700 font-bold py-3 px-4 rounded-lg text-center hover:bg-red-50 transition-colors"
                >
                  📞 Call 1916
                </a>
                <p className="text-xs text-red-100 mt-2 text-center">
                  Delhi Jal Board 24x7 Helpline
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}