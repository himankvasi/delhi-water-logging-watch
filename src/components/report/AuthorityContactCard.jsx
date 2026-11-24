import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Phone, Mail, MapPin, Clock, AlertCircle } from "lucide-react";

export default function AuthorityContactCard({ authority }) {
  const handleCall = (phone) => {
    window.location.href = `tel:${phone}`;
  };

  const handleEmail = (email) => {
    window.location.href = `mailto:${email}`;
  };

  return (
    <Card className="overflow-hidden border-l-4 border-l-blue-600">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-white">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{authority.department_name}</CardTitle>
            <p className="text-sm text-slate-600 mt-1">
              {authority.contact_person && (
                <>
                  {authority.contact_person}
                  {authority.designation && ` - ${authority.designation}`}
                </>
              )}
            </p>
          </div>
          {authority.emergency_available && (
            <Badge className="bg-red-100 text-red-800">
              24x7 Emergency
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-3">
        {/* Zone Coverage */}
        <div className="flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4 text-slate-400" />
          <span className="text-slate-600">
            Zone: <span className="font-medium text-slate-900">{authority.zone}</span>
          </span>
        </div>

        {/* Responsibility Area */}
        {authority.responsibility_area && (
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-slate-400" />
            <span className="text-slate-600">
              Handles: <span className="font-medium text-slate-900">{authority.responsibility_area}</span>
            </span>
          </div>
        )}

        {/* Working Hours */}
        {authority.working_hours && (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-slate-600">{authority.working_hours}</span>
          </div>
        )}

        {/* Office Address */}
        {authority.office_address && (
          <div className="text-sm text-slate-600 pt-2 border-t">
            <p className="font-medium text-slate-900 mb-1">Office Address:</p>
            <p>{authority.office_address}</p>
          </div>
        )}

        {/* Contact Actions */}
        <div className="flex flex-wrap gap-2 pt-3">
          {/* Primary Phone */}
          <Button
            onClick={() => handleCall(authority.phone_primary)}
            className="bg-blue-600 hover:bg-blue-700 flex-1"
          >
            <Phone className="w-4 h-4 mr-2" />
            Call {authority.phone_primary}
          </Button>

          {/* Secondary Phone */}
          {authority.phone_secondary && (
            <Button
              onClick={() => handleCall(authority.phone_secondary)}
              variant="outline"
              className="flex-1"
            >
              <Phone className="w-4 h-4 mr-2" />
              Alt: {authority.phone_secondary}
            </Button>
          )}
        </div>

        {/* Email */}
        {authority.email && (
          <Button
            onClick={() => handleEmail(authority.email)}
            variant="outline"
            className="w-full"
          >
            <Mail className="w-4 h-4 mr-2" />
            {authority.email}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}