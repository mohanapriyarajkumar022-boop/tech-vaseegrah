"use client";
import { useEffect, useState } from "react";
import { 
  Users, 
  Globe, 
  Code, 
  Palette, 
  Cpu,
  Filter,
  X,
  Calendar,
  Mail,
  Building,
  GraduationCap,
  Clock,
  ChevronRight,
  Phone,
  BookOpen,
  Briefcase,
  Link as LinkIcon,
  FileText,
  CheckCircle,
  XCircle,
  Menu,
  ChevronDown,
  RefreshCw,
  AlertCircle
} from "lucide-react";

const TYPES = [
  { 
    label: "Web Dev", 
    value: "Web Development",
    icon: Globe,
    color: "from-emerald-400 to-emerald-600",
    mobileLabel: "Web"
  },
  { 
    label: "Web App", 
    value: "Web App Development",
    icon: Code,
    color: "from-teal-400 to-teal-600",
    mobileLabel: "App"
  },
  { 
    label: "UI/UX", 
    value: "UI/UX",
    icon: Palette,
    color: "from-green-400 to-green-600",
    mobileLabel: "Design"
  },
  { 
    label: "DS/ML", 
    value: "Data Science/ Machine Learning",
    icon: Cpu,
    color: "from-emerald-500 to-teal-700",
    mobileLabel: "AI/ML"
  },
];

// Define a proper type for application
interface InternshipApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year: string;
  department?: string;
  skills: string;
  experience?: string;
  portfolio?: string;
  linkedin?: string;
  internshipType: string;
  internshipDuration: string;
  fromDate?: string;
  toDate?: string;
  submittedAt: string;
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Processing';
  paymentId?: string;
  paymentCompleted?: boolean;
}

export default function AdminDashboardSection() {
  const [data, setData] = useState<InternshipApplication[]>([]);
  const [selectedType, setSelectedType] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  // Check screen size for responsive design
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkMobile = () => setIsMobile(window.innerWidth < 768);
      checkMobile();
      window.addEventListener('resize', checkMobile);
      return () => window.removeEventListener('resize', checkMobile);
    }
  }, []);

  // Fetch applications data
  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/internship/apply", { 
        cache: "no-store",
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      // Ensure all applications have a paymentStatus field
      const applicationsWithPaymentStatus = Array.isArray(result) 
        ? result.map((app: any) => ({
            ...app,
            paymentStatus: app.paymentStatus || 'Pending',
            paymentCompleted: app.paymentCompleted || (app.paymentStatus === 'Paid'),
            paymentId: app.paymentId || null
          }))
        : [];
      
      setData(applicationsWithPaymentStatus);
      setLastUpdated(new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      }));
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and setup polling
  useEffect(() => {
    fetchApplications();
    
    // Set up polling for real-time updates (every 30 seconds)
    const interval = setInterval(fetchApplications, 30000);
    setPollingInterval(interval);
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  // Handle manual refresh
  const handleRefresh = () => {
    setLoading(true);
    fetchApplications();
  };

  // Filter applications based on selected type
  const filtered = selectedType === "ALL"
    ? data
    : data.filter((d) => d.internshipType === selectedType);

  // Count applications by type
  const count = (type: string) =>
    data.filter((d) => d.internshipType === type).length;

  // Handle payment status update
  const handlePaymentStatusChange = async (id: string, newStatus: 'Pending' | 'Paid' | 'Failed' | 'Processing') => {
    if (updatingPayment === id) return;
    
    setUpdatingPayment(id);
    
    try {
      const response = await fetch(`/api/internship/apply/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentStatus: newStatus,
          paymentCompleted: newStatus === 'Paid',
          updatedAt: new Date().toISOString()
        }),
      });

      const result = await response.json();

      if (result.success || response.ok) {
        // Update local state immediately
        setData(prevData => 
          prevData.map(app => 
            app.id === id 
              ? { 
                  ...app, 
                  paymentStatus: newStatus, 
                  paymentCompleted: newStatus === 'Paid',
                  updatedAt: new Date().toISOString()
                } 
              : app
          )
        );
        
        // Show success feedback
        console.log(`Payment status updated to ${newStatus} for application ${id}`);
        
        // Optional: Refresh data to ensure consistency
        setTimeout(() => {
          fetchApplications();
        }, 500);
        
      } else {
        throw new Error(result.message || 'Failed to update payment status');
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      
      // Show error feedback (you could replace this with a toast notification)
      alert(`Error updating payment status: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      // Revert to original status
      fetchApplications();
    } finally {
      setUpdatingPayment(null);
    }
  };

  // Simulate automatic payment update (for demo/testing)
  // In production, this would be triggered by webhook from payment gateway
  const simulatePaymentSuccess = (id: string) => {
    if (window.confirm('Simulate successful payment for this application?')) {
      handlePaymentStatusChange(id, 'Paid');
    }
  };

  // Mobile Card View Component
  const MobileApplicationCard = ({ application }: { application: InternshipApplication }) => (
    <div className="bg-white rounded-xl shadow-md p-4 mb-4 border border-emerald-100">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 flex items-center justify-center">
            <span className="font-bold text-emerald-700">
              {application.name.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="font-bold text-emerald-900">{application.name}</h3>
            <p className="text-sm text-emerald-600">{application.course}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
            application.paymentStatus === 'Paid' 
              ? 'bg-green-100 text-green-800' 
              : application.paymentStatus === 'Processing'
              ? 'bg-yellow-100 text-yellow-800'
              : application.paymentStatus === 'Failed'
              ? 'bg-red-100 text-red-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {application.paymentStatus}
          </span>
          {application.paymentId && (
            <span className="text-xs text-emerald-600 truncate max-w-[80px]">
              ID: {application.paymentId.substring(0, 8)}...
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="flex items-center gap-2 text-sm">
          <Mail className="w-4 h-4 text-emerald-500" />
          <span className="truncate">{application.email}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="w-4 h-4 text-emerald-500" />
          <span>{application.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm col-span-2">
          <Building className="w-4 h-4 text-emerald-500" />
          <span className="truncate">{application.college}</span>
        </div>
      </div>

      <div className="border-t pt-3 mt-3">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-emerald-700">Type</span>
          <span className="px-2 py-1 bg-emerald-50 text-emerald-800 rounded text-sm">
            {application.internshipType}
          </span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-emerald-700">Duration</span>
          <span className="text-sm">{application.internshipDuration}</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-emerald-700">Applied</span>
          <span className="text-sm">
            {new Date(application.submittedAt).toLocaleDateString()}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            {application.linkedin && (
              <a 
                href={application.linkedin} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition"
              >
                <LinkIcon className="w-4 h-4" />
                LinkedIn
              </a>
            )}
            <button
              onClick={() => simulatePaymentSuccess(application.id)}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-100 transition"
            >
              <CheckCircle className="w-4 h-4" />
              Mark Paid
            </button>
          </div>
          
          <select
            value={application.paymentStatus}
            onChange={(e) => handlePaymentStatusChange(application.id, e.target.value as any)}
            disabled={updatingPayment === application.id}
            className={`w-full p-2 rounded-lg border text-sm transition ${
              application.paymentStatus === "Paid"
                ? "bg-green-50 border-green-200 text-green-700"
                : application.paymentStatus === "Processing"
                ? "bg-yellow-50 border-yellow-200 text-yellow-700"
                : application.paymentStatus === "Failed"
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-gray-50 border-gray-200 text-gray-700"
            } ${updatingPayment === application.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
          </select>
          
          {updatingPayment === application.id && (
            <div className="flex items-center justify-center gap-2 text-sm text-emerald-600">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Updating...
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-gradient-to-br from-emerald-50 via-white to-teal-50 min-h-screen">
      {/* Header Section */}
      <div className="mb-6 md:mb-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-emerald-700 to-teal-900 bg-clip-text text-transparent">
              Internship Applications
            </h1>
            <p className="text-emerald-600 mt-2 text-sm md:text-base">
              Manage and track all internship submissions
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-emerald-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
                <span className="font-semibold text-emerald-800 text-sm md:text-base">
                  {data.length} Total
                </span>
              </div>
            </div>
            
            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            
            {/* Mobile Filter Toggle */}
            <button 
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="md:hidden flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-lg"
            >
              <Filter className="w-4 h-4" />
              Filter
              <ChevronDown className={`w-4 h-4 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile Filter Dropdown */}
        {showMobileFilters && (
          <div className="md:hidden mb-6 bg-white rounded-xl shadow-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-emerald-900">Filter by Type</h3>
              <button 
                onClick={() => setShowMobileFilters(false)}
                className="text-emerald-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setSelectedType("ALL");
                  setShowMobileFilters(false);
                }}
                className={`p-3 rounded-lg text-center transition-all ${
                  selectedType === "ALL"
                    ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white"
                    : "bg-emerald-50 text-emerald-800"
                }`}
              >
                All Types
                <div className="text-2xl font-bold mt-1">{data.length}</div>
              </button>
              {TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.value}
                    onClick={() => {
                      setSelectedType(t.value);
                      setShowMobileFilters(false);
                    }}
                    className={`p-3 rounded-lg text-center transition-all ${
                      selectedType === t.value
                        ? `bg-gradient-to-r ${t.color} text-white`
                        : "bg-white border border-emerald-100 text-emerald-800"
                    }`}
                  >
                    <Icon className="w-5 h-5 mx-auto mb-2" />
                    <div className="text-sm font-medium">{t.mobileLabel}</div>
                    <div className="text-xl font-bold mt-1">{count(t.value)}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Desktop Stats Cards Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div
            onClick={() => setSelectedType("ALL")}
            className={`
              relative cursor-pointer rounded-2xl p-4 md:p-6
              transition-all duration-300 transform hover:scale-[1.02]
              ${selectedType === "ALL"
                ? "bg-gradient-to-r from-emerald-600 to-teal-700 shadow-lg scale-[1.02]"
                : "bg-white shadow-md hover:shadow-xl border border-emerald-50"
              }
              overflow-hidden group
            `}
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl ${selectedType === "ALL" ? 'bg-white/20' : 'bg-emerald-50'}`}>
                  <Users className={`w-5 h-5 md:w-6 md:h-6 ${selectedType === "ALL" ? 'text-white' : 'text-emerald-600'}`} />
                </div>
                {selectedType === "ALL" && (
                  <div className="animate-pulse">
                    <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-white" />
                  </div>
                )}
              </div>
              
              <p className={`text-sm font-medium ${selectedType === "ALL" ? 'text-white/90' : 'text-emerald-600'}`}>
                All Types
              </p>
              <p className={`text-2xl md:text-3xl font-bold mt-2 ${selectedType === "ALL" ? 'text-white' : 'text-emerald-900'}`}>
                {data.length}
              </p>
            </div>
          </div>

          {TYPES.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.value}
                onClick={() => setSelectedType(t.value)}
                className={`
                  relative cursor-pointer rounded-2xl p-4 md:p-6
                  transition-all duration-300 transform hover:scale-[1.02]
                  ${selectedType === t.value
                    ? `bg-gradient-to-r ${t.color} shadow-lg scale-[1.02]`
                    : "bg-white shadow-md hover:shadow-xl border border-emerald-50"
                  }
                  overflow-hidden group
                `}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${selectedType === t.value ? 'bg-white/20' : 'bg-emerald-50'}`}>
                      <Icon className={`w-5 h-5 md:w-6 md:h-6 ${selectedType === t.value ? 'text-white' : 'text-emerald-600'}`} />
                    </div>
                    {selectedType === t.value && (
                      <div className="animate-pulse">
                        <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-white" />
                      </div>
                    )}
                  </div>
                  
                  <p className={`text-sm font-medium ${selectedType === t.value ? 'text-white/90' : 'text-emerald-600'}`}>
                    {t.label}
                  </p>
                  <p className={`text-2xl md:text-3xl font-bold mt-2 ${selectedType === t.value ? 'text-white' : 'text-emerald-900'}`}>
                    {count(t.value)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Mini Stats */}
        <div className="md:hidden grid grid-cols-4 gap-2 mb-6">
          <div 
            onClick={() => setSelectedType("ALL")}
            className={`text-center p-3 rounded-xl ${selectedType === "ALL" ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-800'}`}
          >
            <div className="text-lg font-bold">{data.length}</div>
            <div className="text-xs">All</div>
          </div>
          {TYPES.map((t) => (
            <div 
              key={t.value}
              onClick={() => setSelectedType(t.value)}
              className={`text-center p-3 rounded-xl ${selectedType === t.value ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-800'}`}
            >
              <div className="text-lg font-bold">{count(t.value)}</div>
              <div className="text-xs">{t.mobileLabel}</div>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 md:mb-8">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
            <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl shadow-sm border border-emerald-100 whitespace-nowrap">
              <Filter className="w-3 h-3 md:w-4 md:h-4 text-emerald-600" />
              <span className="text-xs md:text-sm font-medium text-emerald-700">
                Filtered by: 
              </span>
              <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded-lg font-semibold text-xs md:text-sm">
                {selectedType === "ALL" ? "All Types" : selectedType.length > 20 ? `${selectedType.substring(0, 20)}...` : selectedType}
              </span>
            </div>
            
            {selectedType !== "ALL" && (
              <button
                onClick={() => setSelectedType("ALL")}
                className="flex items-center gap-2 px-3 py-2 bg-white text-emerald-700 font-semibold rounded-xl hover:bg-emerald-50 transition-all duration-200 shadow-sm border border-emerald-100 hover:shadow whitespace-nowrap"
              >
                <X className="w-3 h-3 md:w-4 md:h-4" />
                <span className="text-xs md:text-sm">Reset</span>
              </button>
            )}
          </div>
          
          <div className="text-xs md:text-sm text-emerald-600 font-medium">
            Showing <span className="font-bold">{filtered.length}</span> of <span className="font-bold">{data.length}</span> applications
            {lastUpdated && (
              <span className="ml-2 text-xs text-emerald-500">
                (Updated: {lastUpdated})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Table Section */}
      <div className="hidden lg:block bg-white rounded-2xl shadow-lg overflow-hidden border border-emerald-100">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px]">
            <thead>
              <tr className="bg-gradient-to-r from-emerald-600 to-teal-700">
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Applicant
                </th>
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Contact
                </th>
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Education
                </th>
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Links
                </th>
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Internship
                </th>
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Timeline
                </th>
                <th className="p-4 text-left text-white font-semibold text-xs md:text-sm uppercase tracking-wider">
                  Payment Status
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-emerald-50 animate-pulse">
                    <td className="p-4"><div className="h-4 bg-emerald-100 rounded w-32"></div></td>
                    <td className="p-4"><div className="h-4 bg-emerald-100 rounded w-40"></div></td>
                    <td className="p-4"><div className="h-4 bg-emerald-100 rounded w-28"></div></td>
                    <td className="p-4"><div className="h-4 bg-emerald-100 rounded w-24"></div></td>
                    <td className="p-4"><div className="h-4 bg-emerald-100 rounded w-36"></div></td>
                    <td className="p-4"><div className="h-4 bg-emerald-100 rounded w-36"></div></td>
                    <td className="p-4"><div className="h-6 bg-emerald-100 rounded w-20"></div></td>
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map((d, i) => (
                  <tr
                    key={d.id || i}
                    className="border-b border-emerald-50 hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-teal-50/50 transition-all duration-200"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-emerald-100 to-teal-100 flex items-center justify-center">
                          <span className="font-bold text-emerald-700">
                            {d.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-emerald-900 text-sm md:text-base">
                            {d.name}
                          </p>
                          <p className="text-xs text-emerald-600">{d.department || d.course}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <p className="text-sm text-emerald-900 truncate max-w-[180px]">{d.email}</p>
                        <p className="text-sm text-emerald-700">{d.phone}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-emerald-900 truncate max-w-[180px]">{d.college}</p>
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-3 h-3 text-emerald-500" />
                          <span className="text-xs text-emerald-700">{d.course}</span>
                          <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-1 rounded">
                            Year {d.year}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-600 truncate max-w-[180px]">{d.skills}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-2">
                        {d.linkedin && (
                          <a 
                            href={d.linkedin} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            <LinkIcon className="w-3 h-3" />
                            LinkedIn
                          </a>
                        )}
                        {d.portfolio && (
                          <a 
                            href={d.portfolio} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-800 hover:underline"
                          >
                            <Briefcase className="w-3 h-3" />
                            Portfolio
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-2">
                        <span className="px-3 py-1 bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 font-semibold rounded-lg text-xs md:text-sm">
                          {d.internshipType}
                        </span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-emerald-500" />
                          <span className="text-sm text-emerald-700">{d.internshipDuration}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                          <span className="text-xs font-medium text-emerald-700">
                            {d.fromDate ? new Date(d.fromDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            }) : 'Not set'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-teal-400"></div>
                          <span className="text-xs font-medium text-emerald-700">
                            {d.toDate ? new Date(d.toDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric',
                              year: 'numeric'
                            }) : 'Not set'}
                          </span>
                        </div>
                        <p className="text-xs text-emerald-500 mt-2">
                          Applied: {new Date(d.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <select
                            value={d.paymentStatus || 'Pending'}
                            onChange={(e) => handlePaymentStatusChange(d.id, e.target.value as any)}
                            disabled={updatingPayment === d.id}
                            className={`flex-1 p-2 rounded-lg border text-sm ${
                              d.paymentStatus === "Paid"
                                ? "bg-green-50 border-green-200 text-green-700"
                                : d.paymentStatus === "Processing"
                                ? "bg-yellow-50 border-yellow-200 text-yellow-700"
                                : d.paymentStatus === "Failed"
                                ? "bg-red-50 border-red-200 text-red-700"
                                : "bg-gray-50 border-gray-200 text-gray-700"
                            } ${updatingPayment === d.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Paid">Paid</option>
                            <option value="Failed">Failed</option>
                          </select>
                          <button
                            onClick={() => simulatePaymentSuccess(d.id)}
                            className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition"
                            title="Mark as Paid"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className={`inline-flex items-center gap-1 text-xs ${
                            d.paymentStatus === 'Paid' 
                              ? 'text-green-600' 
                              : d.paymentStatus === 'Processing'
                              ? 'text-yellow-600'
                              : d.paymentStatus === 'Failed'
                              ? 'text-red-600'
                              : 'text-gray-600'
                          }`}>
                            {d.paymentStatus === 'Paid' ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : d.paymentStatus === 'Processing' ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : d.paymentStatus === 'Failed' ? (
                              <XCircle className="w-3 h-3" />
                            ) : (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            {d.paymentStatus || 'Pending'}
                          </div>
                          
                          {updatingPayment === d.id && (
                            <div className="flex items-center gap-1 text-xs text-emerald-500">
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              Updating...
                            </div>
                          )}
                        </div>
                        
                        {d.paymentId && (
                          <p className="text-xs text-gray-500 truncate">
                            Payment ID: {d.paymentId}
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 md:p-10 text-center">
                    <div className="flex flex-col items-center justify-center gap-4">
                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-emerald-50 flex items-center justify-center">
                        <Users className="w-8 h-8 md:w-10 md:h-10 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-emerald-900 mb-2">
                          No applications found
                        </h3>
                        <p className="text-emerald-600 max-w-md text-sm md:text-base">
                          {selectedType === "ALL" 
                            ? "There are no internship applications yet."
                            : `No applications found for "${selectedType}". Try selecting a different filter.`
                          }
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Table Footer */}
        {filtered.length > 0 && (
          <div className="px-4 md:px-5 py-3 md:py-4 bg-emerald-50 border-t border-emerald-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div className="text-xs md:text-sm text-emerald-700">
                Showing <span className="font-bold">{filtered.length}</span> applications
                <span className="ml-2 text-emerald-500">
                  • Auto-refresh every 30 seconds
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-xs md:text-sm text-emerald-600">
                  Last updated: {lastUpdated || 'Just now'}
                </div>
                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="flex items-center gap-1 text-xs text-emerald-700 hover:text-emerald-900"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  Refresh Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-emerald-100 animate-pulse">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100"></div>
                  <div>
                    <div className="h-4 bg-emerald-100 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-emerald-100 rounded w-24"></div>
                  </div>
                </div>
                <div className="h-6 bg-emerald-100 rounded w-16"></div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-emerald-100 rounded w-full"></div>
                <div className="h-3 bg-emerald-100 rounded w-3/4"></div>
              </div>
            </div>
          ))
        ) : filtered.length > 0 ? (
          <div>
            {filtered.map((application, i) => (
              <MobileApplicationCard key={application.id || i} application={application} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-emerald-900 mb-2">
              No applications found
            </h3>
            <p className="text-emerald-600 text-sm">
              {selectedType === "ALL" 
                ? "There are no internship applications yet."
                : `No applications found for "${selectedType}".`
              }
            </p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="mt-4 text-center text-sm text-emerald-600">
            Showing {filtered.length} of {data.length} applications
            {lastUpdated && (
              <span className="block mt-1 text-xs text-emerald-500">
                Updated: {lastUpdated}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}