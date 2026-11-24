import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, Camera, Upload, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const ZONES = [
  "North",
  "South",
  "East",
  "West",
  "Central",
  "North East",
  "North West",
  "South West",
  "South East",
  "Shahdara",
  "New Delhi",
  "Cantonment",
];

const SEVERITIES = ["Low", "Moderate", "High", "Critical"];

export default function ReportForm({ onSubmitSuccess }) {
  const [formData, setFormData] = useState({
    reporter_name: "",
    reporter_phone: "",
    reporter_email: "",
    location_name: "",
    ward: "",
    zone: "",
    latitude: null,
    longitude: null,
    severity: "Moderate",
    water_depth_cm: "",
    description: "",
    photo_urls: [],
  });

  const [loading, setLoading] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGetLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          handleChange("latitude", position.coords.latitude);
          handleChange("longitude", position.coords.longitude);
          setGettingLocation(false);
        },
        (error) => {
          alert("Unable to get your location. Please enter manually.");
          setGettingLocation(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
      setGettingLocation(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingPhotos(true);
    try {
      const uploadPromises = files.map(async (file) => {
        const result = await base44.integrations.Core.UploadFile({ file });
        return result.file_url;
      });

      const urls = await Promise.all(uploadPromises);
      handleChange("photo_urls", [...formData.photo_urls, ...urls]);
    } catch (error) {
      alert("Failed to upload photos. Please try again.");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.reporter_name || !formData.reporter_phone) {
      alert("Please provide your name and phone number");
      return;
    }
    if (!formData.location_name || !formData.zone) {
      alert("Please provide location details");
      return;
    }

    setLoading(true);
    try {
      await base44.entities.CitizenReport.create(formData);
      
      // Reset form
      setFormData({
        reporter_name: "",
        reporter_phone: "",
        reporter_email: "",
        location_name: "",
        ward: "",
        zone: "",
        latitude: null,
        longitude: null,
        severity: "Moderate",
        water_depth_cm: "",
        description: "",
        photo_urls: [],
      });

      onSubmitSuccess && onSubmitSuccess();
    } catch (error) {
      alert("Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Reporter Information */}
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Your Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="reporter_name">Name *</Label>
            <Input
              id="reporter_name"
              value={formData.reporter_name}
              onChange={(e) => handleChange("reporter_name", e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>
          <div>
            <Label htmlFor="reporter_phone">Phone Number *</Label>
            <Input
              id="reporter_phone"
              type="tel"
              value={formData.reporter_phone}
              onChange={(e) => handleChange("reporter_phone", e.target.value)}
              placeholder="10-digit mobile number"
              required
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="reporter_email">Email (Optional)</Label>
            <Input
              id="reporter_email"
              type="email"
              value={formData.reporter_email}
              onChange={(e) => handleChange("reporter_email", e.target.value)}
              placeholder="your.email@example.com"
            />
          </div>
        </div>
      </div>

      {/* Location Information */}
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Location Details
        </h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="location_name">Location/Address *</Label>
            <Input
              id="location_name"
              value={formData.location_name}
              onChange={(e) => handleChange("location_name", e.target.value)}
              placeholder="e.g., ITO Metro Station, Connaught Place"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="zone">Zone *</Label>
              <Select
                value={formData.zone}
                onValueChange={(value) => handleChange("zone", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent>
                  {ZONES.map((zone) => (
                    <SelectItem key={zone} value={zone}>
                      {zone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="ward">Ward (Optional)</Label>
              <Input
                id="ward"
                value={formData.ward}
                onChange={(e) => handleChange("ward", e.target.value)}
                placeholder="Ward number or name"
              />
            </div>
          </div>

          <div>
            <Label>GPS Coordinates (Optional)</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                step="any"
                value={formData.latitude || ""}
                onChange={(e) =>
                  handleChange("latitude", parseFloat(e.target.value))
                }
                placeholder="Latitude"
              />
              <Input
                type="number"
                step="any"
                value={formData.longitude || ""}
                onChange={(e) =>
                  handleChange("longitude", parseFloat(e.target.value))
                }
                placeholder="Longitude"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleGetLocation}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Issue Details */}
      <div className="bg-white rounded-xl p-6 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Water-Logging Details
        </h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="severity">Severity Level *</Label>
              <Select
                value={formData.severity}
                onValueChange={(value) => handleChange("severity", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((severity) => (
                    <SelectItem key={severity} value={severity}>
                      {severity}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="water_depth_cm">
                Estimated Water Depth (cm)
              </Label>
              <Input
                id="water_depth_cm"
                type="number"
                value={formData.water_depth_cm}
                onChange={(e) =>
                  handleChange("water_depth_cm", parseFloat(e.target.value))
                }
                placeholder="e.g., 30"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Describe the water-logging situation, any damages, traffic issues, etc."
              rows={4}
            />
          </div>

          <div>
            <Label>Photos (Optional)</Label>
            <div className="mt-2">
              <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <div className="text-center">
                  {uploadingPhotos ? (
                    <Loader2 className="w-8 h-8 mx-auto text-blue-600 animate-spin mb-2" />
                  ) : (
                    <Camera className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  )}
                  <p className="text-sm text-slate-600">
                    {uploadingPhotos
                      ? "Uploading photos..."
                      : "Click to upload photos"}
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhotos}
                />
              </label>
            </div>
            {formData.photo_urls.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.photo_urls.map((url, index) => (
                  <div key={index} className="relative">
                    <img
                      src={url}
                      alt={`Upload ${index + 1}`}
                      className="w-20 h-20 object-cover rounded-lg border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newUrls = formData.photo_urls.filter(
                          (_, i) => i !== index
                        );
                        handleChange("photo_urls", newUrls);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <Button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 px-8"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Report"
          )}
        </Button>
      </div>
    </form>
  );
}