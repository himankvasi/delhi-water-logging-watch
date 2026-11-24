import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
  User,
  Calendar,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import moment from "moment";

const STATUSES = ["All", "Pending", "Acknowledged", "In Progress", "Resolved", "Rejected"];
const ZONES = ["All", "North", "South", "East", "West", "Central", "North East", "North West", "South West", "South East", "Shahdara", "New Delhi"];

const statusConfig = {
  Pending: { color: "bg-amber-100 text-amber-800", icon: Clock },
  Acknowledged: { color: "bg-blue-100 text-blue-800", icon: Eye },
  "In Progress": { color: "bg-purple-100 text-purple-800", icon: AlertCircle },
  Resolved: { color: "bg-green-100 text-green-800", icon: CheckCircle },
  Rejected: { color: "bg-red-100 text-red-800", icon: XCircle },
};

export default function CitizenReports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [zoneFilter, setZoneFilter] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);

  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["citizen-reports", isAuthenticated],
    queryFn: () => base44.entities.CitizenReport.list("-created_date"),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, notes }) =>
      base44.entities.CitizenReport.update(id, {
        status,
        resolution_notes: notes,
        resolved_date: status === "Resolved" ? new Date().toISOString().split("T")[0] : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["citizen-reports"] });
      setSelectedReport(null);
    },
  });

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.location_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.reporter_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.ward?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    const matchesZone = zoneFilter === "All" || r.zone === zoneFilter;
    return matchesSearch && matchesStatus && matchesZone;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {!isAuthenticated && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Reports contain reporters' names and phone numbers, so only signed-in admins can view them.{" "}
            <Link to="/Login" className="font-medium underline">Admin sign in</Link>. Anyone can still{" "}
            <Link to="/ReportWaterLogging" className="font-medium underline">submit a report</Link>.
          </div>
        )}
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg shadow-blue-200">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Citizen Reports
              </h1>
              <p className="text-slate-500">
                Track and manage water-logging reports from citizens
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">
              {filteredReports.length}
            </div>
            <div className="text-sm text-slate-500">Total Reports</div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6"
        >
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[250px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by location, reporter, or ward..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Clock className="w-4 h-4 mr-2 text-slate-400" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={zoneFilter} onValueChange={setZoneFilter}>
              <SelectTrigger className="w-[180px]">
                <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                <SelectValue placeholder="Zone" />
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
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Reporter</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reported On</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <TableRow key={i}>
                      {Array(7)
                        .fill(0)
                        .map((_, j) => (
                          <TableCell key={j}>
                            <Skeleton className="h-4 w-20" />
                          </TableCell>
                        ))}
                    </TableRow>
                  ))
              ) : filteredReports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <AlertCircle className="w-12 h-12 mx-auto text-slate-200 mb-3" />
                    <p className="text-slate-500">No reports found</p>
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {filteredReports.map((report, index) => {
                    const StatusIcon = statusConfig[report.status]?.icon || Clock;
                    return (
                      <motion.tr
                        key={report.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.03 }}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {report.reporter_name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {report.reporter_phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {report.location_name}
                            </div>
                            {report.ward && (
                              <div className="text-xs text-slate-500">
                                Ward: {report.ward}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{report.zone}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              report.severity === "Critical"
                                ? "bg-red-100 text-red-800"
                                : report.severity === "High"
                                ? "bg-orange-100 text-orange-800"
                                : report.severity === "Moderate"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-green-100 text-green-800"
                            }
                          >
                            {report.severity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={statusConfig[report.status]?.color}
                          >
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {moment(report.created_date).format("MMM D, YYYY")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedReport(report)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              )}
            </TableBody>
          </Table>
        </motion.div>

        {/* Report Detail Modal */}
        <ReportDetailModal
          report={selectedReport}
          open={!!selectedReport}
          onClose={() => setSelectedReport(null)}
          onUpdateStatus={updateStatusMutation}
        />
      </div>
    </div>
  );
}

function ReportDetailModal({ report, open, onClose, onUpdateStatus }) {
  const [newStatus, setNewStatus] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");

  if (!report) return null;

  const handleUpdateStatus = () => {
    if (!newStatus) return;
    onUpdateStatus.mutate({
      id: report.id,
      status: newStatus,
      notes: resolutionNotes,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Report Details</DialogTitle>
          <DialogDescription>
            Submitted on {moment(report.created_date).format("MMMM D, YYYY [at] h:mm A")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Reporter Info */}
          <div className="bg-slate-50 rounded-lg p-4">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <User className="w-4 h-4" />
              Reporter Information
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-500">Name:</span>
                <p className="font-medium">{report.reporter_name}</p>
              </div>
              <div>
                <span className="text-slate-500">Phone:</span>
                <p className="font-medium">{report.reporter_phone}</p>
              </div>
              {report.reporter_email && (
                <div className="col-span-2">
                  <span className="text-slate-500">Email:</span>
                  <p className="font-medium">{report.reporter_email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Location Info */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Location Details
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-500">Location:</span>
                <p className="font-medium">{report.location_name}</p>
              </div>
              <div>
                <span className="text-slate-500">Zone:</span>
                <p className="font-medium">{report.zone}</p>
              </div>
              {report.ward && (
                <div>
                  <span className="text-slate-500">Ward:</span>
                  <p className="font-medium">{report.ward}</p>
                </div>
              )}
              {report.latitude && report.longitude && (
                <div>
                  <span className="text-slate-500">Coordinates:</span>
                  <p className="font-medium text-xs">
                    {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Issue Details */}
          <div>
            <h3 className="font-semibold text-slate-900 mb-3">Issue Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm mb-3">
              <div>
                <span className="text-slate-500">Severity:</span>
                <Badge
                  className={
                    report.severity === "Critical"
                      ? "bg-red-100 text-red-800 ml-2"
                      : report.severity === "High"
                      ? "bg-orange-100 text-orange-800 ml-2"
                      : report.severity === "Moderate"
                      ? "bg-amber-100 text-amber-800 ml-2"
                      : "bg-green-100 text-green-800 ml-2"
                  }
                >
                  {report.severity}
                </Badge>
              </div>
              {report.water_depth_cm && (
                <div>
                  <span className="text-slate-500">Water Depth:</span>
                  <p className="font-medium">{report.water_depth_cm} cm</p>
                </div>
              )}
            </div>
            {report.description && (
              <div>
                <span className="text-slate-500">Description:</span>
                <p className="mt-1 text-slate-700">{report.description}</p>
              </div>
            )}
          </div>

          {/* Photos */}
          {report.photo_urls && report.photo_urls.length > 0 && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-3">Photos</h3>
              <div className="grid grid-cols-3 gap-3">
                {report.photo_urls.map((url, index) => (
                  <a
                    key={index}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aspect-square rounded-lg overflow-hidden border border-slate-200 hover:opacity-80 transition-opacity"
                  >
                    <img
                      src={url}
                      alt={`Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Status Update */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-slate-900 mb-3">
              Update Status
            </h3>
            <div className="space-y-3">
              <div>
                <Label>Current Status</Label>
                <Badge className={statusConfig[report.status]?.color + " text-sm mt-1"}>
                  {report.status}
                </Badge>
              </div>
              <div>
                <Label>New Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select new status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.filter((s) => s !== "All").map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Resolution Notes</Label>
                <Textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Add notes about the resolution or actions taken..."
                  rows={3}
                />
              </div>
              <Button
                onClick={handleUpdateStatus}
                disabled={!newStatus || onUpdateStatus.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {onUpdateStatus.isPending ? "Updating..." : "Update Status"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}