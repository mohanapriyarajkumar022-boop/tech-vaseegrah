// src/sections/admin/AdminDashboardSection.tsx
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
  Mail,
  Building,
  GraduationCap,
  Clock,
  ChevronRight,
  Phone,
  BookOpen,
  Briefcase,
  Link as LinkIcon,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle,
  Download,
  Eye,
  MoreVertical,
  Calendar,
  ChevronDown,
  Search,
  ExternalLink,
  Circle,
  Hash,
  User,
  Book,
  CalendarDays,
  CreditCard,
  Check,
  FileText,
  ArrowUpRight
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
  status?: 'New' | 'Reviewed' | 'Shortlisted' | 'Rejected';
}

export default function AdminDashboardSection() {
  const [data, setData] = useState<InternshipApplication[]>([]);
  
  // Log data state changes for debugging
  useEffect(() => {
    console.log('Data state changed, length:', data.length);
    if (data.length > 0) {
      console.log('First data item:', data[0]);
    }
  }, [data]);
  const [selectedType, setSelectedType] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [updatingPayment, setUpdatingPayment] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [selectedApplications, setSelectedApplications] = useState<Set<string>>(new Set());
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [bulkUpdateStatus, setBulkUpdateStatus] = useState<'Pending' | 'Paid' | 'Failed' | 'Processing'>('Paid');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    processing: 0,
    failed: 0,
    webDev: 0,
    webApp: 0,
    uiux: 0,
    dsml: 0
  });

  // Category stats
  const [categoryStats, setCategoryStats] = useState<{
    total: number;
    categories: { category: string; count: number; percentage: number }[];
    breakdown: Record<string, number>;
  }>({
    total: 0,
    categories: [],
    breakdown: {}
  });

  // Fetch applications data
  const fetchApplications = async () => {
    try {
      // Fetch main applications data
      const response = await fetch("/api/internship/apply", { 
        cache: "no-store",
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Safely parse JSON with validation
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Response is not JSON:', contentType);
        setLoading(false); // Ensure loading is set to false
        return; // Exit early if not JSON
      }
      
      const text = await response.text(); // Read as text first to handle empty responses
      if (!text) {
        console.warn('Empty response received from API');
        setData([]); // Set empty data array
        updateStats([]);
        setLoading(false); // Ensure loading is set to false
        return;
      }
      
      try {
        const result = JSON.parse(text);
        console.log('API Response:', result);
        console.log('Number of applications received:', Array.isArray(result) ? result.length : 0);
        
        // Ensure all applications have a paymentStatus field
        const applicationsWithPaymentStatus = Array.isArray(result) 
          ? result.map((app: any) => ({
              ...app,
              paymentStatus: app.paymentStatus || 'Pending',
              paymentCompleted: app.paymentCompleted || (app.paymentStatus === 'Paid'),
              paymentId: app.paymentId || null,
              status: app.status || 'New'
            }))
          : [];
        
        console.log('Processed applications:', applicationsWithPaymentStatus.length);
        console.log('Sample processed application:', applicationsWithPaymentStatus[0]);
        setData(applicationsWithPaymentStatus);
        console.log('State updated with', applicationsWithPaymentStatus.length, 'applications');
        updateStats(applicationsWithPaymentStatus);
        setLastUpdated(new Date().toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit',
          second: '2-digit'
        }));
      } catch (parseError) {
        console.error('Error parsing JSON response:', parseError);
        console.error('Raw response text:', text);
        setData([]); // Set empty data array as fallback
        updateStats([]);
      }

      // Fetch category stats separately
      const categoryResponse = await fetch("/api/admin/internship/category-stats", { 
        cache: "no-store",
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      if (categoryResponse.ok) {
        const categoryResult = await categoryResponse.json();
        console.log('Category stats:', categoryResult);
        setCategoryStats(categoryResult);
      } else {
        console.error('Failed to fetch category stats:', categoryResponse.status);
      }
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        // Network error (e.g., cancelled request during page refresh)
        console.warn('Network error during fetch (likely page refresh/navigation):', error.message);
      } else {
        console.error("Error fetching applications:", error);
      }
      setLoading(false); // Ensure loading is set to false even on error
    } finally {
      setLoading(false); // This is redundant now but kept for safety
    }
  };

  // Update stats
  const updateStats = (applications: InternshipApplication[]) => {
    console.log('Updating stats with', applications.length, 'applications');
    const total = applications.length;
    const paid = applications.filter(app => app.paymentStatus === 'Paid').length;
    const pending = applications.filter(app => app.paymentStatus === 'Pending').length;
    const processing = applications.filter(app => app.paymentStatus === 'Processing').length;
    const failed = applications.filter(app => app.paymentStatus === 'Failed').length;
    
    // Use category stats for breakdown if available, otherwise calculate from applications
    const webDev = categoryStats.breakdown['Web Development'] || 
                   applications.filter(app => 
                     normalizeInternshipType(app.internshipType) === normalizeInternshipType('Web Development')
                   ).length;
    const webApp = categoryStats.breakdown['Web App Development'] ||
                   applications.filter(app => 
                     normalizeInternshipType(app.internshipType) === normalizeInternshipType('Web App Development')
                   ).length;
    const uiux = categoryStats.breakdown['UI/UX'] ||
                 applications.filter(app => 
                   normalizeInternshipType(app.internshipType) === normalizeInternshipType('UI/UX')
                 ).length;
    const dsml = categoryStats.breakdown['Data Science/ Machine Learning'] ||
                 applications.filter(app => 
                   normalizeInternshipType(app.internshipType) === normalizeInternshipType('Data Science/ Machine Learning')
                 ).length;
    
    console.log('Stats calculated:', { total, paid, pending, processing, failed, webDev, webApp, uiux, dsml });
    setStats({ total, paid, pending, processing, failed, webDev, webApp, uiux, dsml });
  };

  // Log loading state changes for debugging
  useEffect(() => {
    console.log('Loading state changed to:', loading);
  }, [loading]);

  // Initial fetch and setup polling
  useEffect(() => {
    let isCancelled = false;
    
    const fetchData = async () => {
      if (!isCancelled) {
        console.log('Starting data fetch...');
        await fetchApplications();
        console.log('Data fetch completed');
      }
    };
    
    fetchData();
    
    // Set up polling for real-time updates (every 30 seconds)
    const interval = setInterval(async () => {
      if (!isCancelled) {
        console.log('Polling for updates...');
        await fetchApplications();
      }
    }, 30000);
    
    return () => {
      console.log('Cleaning up dashboard component');
      isCancelled = true;
      if (interval) clearInterval(interval);
    };
  }, []);

  // Handle manual refresh
  const handleRefresh = () => {
    setLoading(true);
    fetchApplications();
  };

  // Normalize internship type for comparison (handle case insensitivity and variations)
  const normalizeInternshipType = (type: string) => {
    return type.trim().toLowerCase()
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/[-_]/g, ' '); // Replace hyphens and underscores with spaces
  };

  // Filter applications based on selected type and search
  const filtered = selectedType === "ALL"
    ? data.filter(app => 
        !searchTerm || 
        app.name.toLowerCase().trim() === searchTerm.toLowerCase().trim() ||
        app.email.toLowerCase().trim() === searchTerm.toLowerCase().trim() ||
        app.college.toLowerCase().trim() === searchTerm.toLowerCase().trim()
      )
    : data.filter((d) => 
        normalizeInternshipType(d.internshipType) === normalizeInternshipType(selectedType) && 
        (!searchTerm || 
         d.name.toLowerCase().trim() === searchTerm.toLowerCase().trim() ||
         d.email.toLowerCase().trim() === searchTerm.toLowerCase().trim() ||
         d.college.toLowerCase().trim() === searchTerm.toLowerCase().trim())
      );

  // Count applications by type
  const count = (type: string) =>
    data.filter((d) => normalizeInternshipType(d.internshipType) === normalizeInternshipType(type)).length;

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

      // Safely parse JSON response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const text = await response.text();
        const result = text ? JSON.parse(text) : {};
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
          
          // Update stats
          fetchApplications();
          
        } else {
          throw new Error(result.message || 'Failed to update payment status');
        }
      } else {
        // Handle non-JSON responses
        if (response.ok) {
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
          
          // Update stats
          fetchApplications();
        } else {
          throw new Error('Failed to update payment status');
        }
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert(`Error updating payment status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setUpdatingPayment(null);
    }
  };

  // Toggle individual application selection
  const toggleApplicationSelection = (id: string) => {
    setSelectedApplications(prev => {
      const newSelected = new Set(prev);
      if (newSelected.has(id)) {
        newSelected.delete(id);
      } else {
        newSelected.add(id);
      }
      return newSelected;
    });
  };

  // Toggle select all applications
  const toggleSelectAll = () => {
    if (selectedApplications.size === filtered.length) {
      // Deselect all
      setSelectedApplications(new Set());
    } else {
      // Select all filtered applications
      const allIds = new Set(filtered.map(app => app.id));
      setSelectedApplications(allIds);
    }
  };

  // Export data as CSV
  const exportToCSV = () => {
    const headers = [
      'Name', 'Email', 'Phone', 'College', 'Course', 'Year', 
      'Internship Type', 'Duration', 'Payment Status', 'Applied Date'
    ];
    
    const csvData = filtered.map(app => [
      `"${app.name}"`,
      `"${app.email}"`,
      `"${app.phone}"`,
      `"${app.college}"`,
      `"${app.course}"`,
      `"${app.year}"`,
      `"${app.internshipType}"`,
      `"${app.internshipDuration}"`,
      `"${app.paymentStatus}"`,
      `"${new Date(app.submittedAt).toLocaleDateString()}"`
    ]);
    
    const csv = [headers.join(','), ...csvData.map(row => row.join(','))].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `internship-applications-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // View application details
  const viewApplicationDetails = (id: string) => {
    const app = data.find(d => d.id === id);
    if (app) {
      const details = `
        Name: ${app.name}
        Email: ${app.email}
        Phone: ${app.phone}
        College: ${app.college}
        Course: ${app.course}
        Year: ${app.year}
        Skills: ${app.skills}
        Internship Type: ${app.internshipType}
        Duration: ${app.internshipDuration}
        Payment Status: ${app.paymentStatus}
        Applied: ${new Date(app.submittedAt).toLocaleString()}
        ${app.linkedin ? `LinkedIn: ${app.linkedin}` : ''}
        ${app.portfolio ? `Portfolio: ${app.portfolio}` : ''}
      `;
      alert(details);
    }
  };

  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get payment status badge color
  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats - CHANGED ONLY THIS SECTION TO GREEN */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white"> {/* Changed from white to green gradient */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-2">Internship Applications</h1> {/* Removed text-gray-900, now inherits white from parent */}
            <p className="text-emerald-100">Manage and track all internship submissions</p> {/* Changed from text-gray-600 to text-emerald-100 */}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-white text-emerald-700 font-medium rounded-lg hover:bg-emerald-50 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Cards - CHANGED BACKGROUNDS TO MATCH GREEN THEME */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30"> {/* Changed from bg-emerald-50 to white/20 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Total</p> {/* Changed from text-emerald-600 to text-emerald-100 */}
                <p className="text-2xl font-bold text-white">{stats.total}</p> {/* Changed from text-emerald-900 to text-white */}
              </div>
              <Users className="w-8 h-8 text-white/70" /> {/* Changed from text-emerald-400 to white/70 */}
            </div>
          </div>
          
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30"> {/* Changed from bg-green-50 to white/20 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Paid</p> {/* Changed from text-green-600 to text-emerald-100 */}
                <p className="text-2xl font-bold text-white">{stats.paid}</p> {/* Changed from text-green-900 to text-white */}
              </div>
              <CheckCircle className="w-8 h-8 text-white/70" /> {/* Changed from text-green-400 to white/70 */}
            </div>
          </div>
          
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30"> {/* Changed from bg-yellow-50 to white/20 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Pending</p> {/* Changed from text-yellow-600 to text-emerald-100 */}
                <p className="text-2xl font-bold text-white">{stats.pending}</p> {/* Changed from text-yellow-900 to text-white */}
              </div>
              <AlertCircle className="w-8 h-8 text-white/70" /> {/* Changed from text-yellow-400 to white/70 */}
            </div>
          </div>
          
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30"> {/* Changed from bg-blue-50 to white/20 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Processing</p> {/* Changed from text-blue-600 to text-emerald-100 */}
                <p className="text-2xl font-bold text-white">{stats.processing}</p> {/* Changed from text-blue-900 to text-white */}
              </div>
              <RefreshCw className="w-8 h-8 text-white/70" /> {/* Changed from text-blue-400 to white/70 */}
            </div>
          </div>
          
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30"> {/* Changed from bg-red-50 to white/20 */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Failed</p> {/* Changed from text-red-600 to text-emerald-100 */}
                <p className="text-2xl font-bold text-white">{stats.failed}</p> {/* Changed from text-red-900 to text-white */}
              </div>
              <XCircle className="w-8 h-8 text-white/70" /> {/* Changed from text-red-400 to white/70 */}
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions Bar - NO CHANGES HERE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="search"
                placeholder="Search applications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700"
              >
                <Filter className="w-4 h-4" />
                Filter
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              
              {selectedType !== "ALL" && (
                <button
                  onClick={() => setSelectedType("ALL")}
                  className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  <X className="w-4 h-4" />
                  Clear Filter
                </button>
              )}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <button
                onClick={() => setSelectedType("ALL")}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedType === "ALL"
                    ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white"
                    : "bg-gray-50 text-gray-800 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${selectedType === "ALL" ? 'bg-white/20' : 'bg-white'}`}>
                    <Users className={`w-5 h-5 ${selectedType === "ALL" ? 'text-white' : 'text-emerald-600'}`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium">All Types</div>
                    <div className="text-2xl font-bold mt-1">{data.length}</div>
                  </div>
                </div>
              </button>
              {TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.value}
                    onClick={() => setSelectedType(t.value)}
                    className={`p-4 rounded-xl text-left transition-all ${
                      selectedType === t.value
                        ? `bg-gradient-to-r ${t.color} text-white`
                        : "bg-gray-50 text-gray-800 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${selectedType === t.value ? 'bg-white/20' : 'bg-white'}`}>
                        <Icon className={`w-5 h-5 ${selectedType === t.value ? 'text-white' : 'text-emerald-600'}`} />
                      </div>
                      <div>
                        <div className="text-sm font-medium">{t.label}</div>
                        <div className="text-2xl font-bold mt-1">
                          {t.value === "Web Development" ? stats.webDev :
                           t.value === "Web App Development" ? stats.webApp :
                           t.value === "UI/UX" ? stats.uiux :
                           stats.dsml}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Applications Table - NO CHANGES HERE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gradient-to-r from-emerald-600 to-teal-700">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  APPLICANT
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  CONTACT
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  EDUCATION
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  LINKS
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  INTERNSHIP
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  TIMELINE
                </th>
                <th className="text-left py-4 px-6 text-sm font-semibold text-white uppercase tracking-wider">
                  PAYMENT STATUS
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                        <div>
                          <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-24"></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="h-4 bg-gray-200 rounded w-40"></div>
                        <div className="h-3 bg-gray-200 rounded w-32"></div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="h-4 bg-gray-200 rounded w-48"></div>
                        <div className="flex items-center gap-2">
                          <div className="h-3 bg-gray-200 rounded w-24"></div>
                          <div className="h-5 bg-gray-200 rounded w-16"></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-8 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="h-5 bg-gray-200 rounded w-24"></div>
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="h-4 bg-gray-200 rounded w-28"></div>
                        <div className="h-4 bg-gray-200 rounded w-28"></div>
                        <div className="h-3 bg-gray-200 rounded w-32"></div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-8 bg-gray-200 rounded w-20"></div>
                    </td>
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map((d) => (
                  <tr 
                    key={d.id} 
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {/* APPLICANT Column */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-100 to-teal-100 flex items-center justify-center">
                          <span className="font-bold text-emerald-700 text-sm">
                            {d.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{d.name}</p>
                          <p className="text-sm text-gray-500">{d.course}</p>
                        </div>
                      </div>
                    </td>

                    {/* CONTACT Column */}
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="truncate max-w-[180px]">{d.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{d.phone}</span>
                        </div>
                      </div>
                    </td>

                    {/* EDUCATION Column */}
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <p className="font-medium text-gray-900 truncate max-w-[200px]">{d.college}</p>
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">{d.course}</span>
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            Year {d.year}
                          </span>
                        </div>
                        {d.skills && (
                          <p className="text-xs text-gray-500 truncate max-w-[200px]">
                            {d.skills}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* LINKS Column */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {d.linkedin && (
                          <a
                            href={d.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
                            title="LinkedIn Profile"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                            </svg>
                          </a>
                        )}
                        {d.portfolio && (
                          <a
                            href={d.portfolio}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition"
                            title="Portfolio"
                          >
                            <Briefcase className="w-4 h-4" />
                          </a>
                        )}
                        {!d.linkedin && !d.portfolio && (
                          <span className="text-sm text-gray-400">No links</span>
                        )}
                      </div>
                    </td>

                    {/* INTERNSHIP Column */}
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          {d.internshipType}
                        </span>
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{d.internshipDuration}</span>
                        </div>
                      </div>
                    </td>

                    {/* TIMELINE Column */}
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                          <span className="text-sm font-medium text-gray-700">
                            {formatDate(d.fromDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                          <span className="text-sm font-medium text-gray-700">
                            {formatDate(d.toDate)}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Applied: {new Date(d.submittedAt).toLocaleDateString('en-GB')}
                        </p>
                      </div>
                    </td>

                    {/* PAYMENT STATUS Column */}
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getPaymentStatusColor(d.paymentStatus)}`}>
                          {d.paymentStatus === 'Paid' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {d.paymentStatus === 'Processing' && <RefreshCw className="w-3 h-3 mr-1 animate-spin" />}
                          {d.paymentStatus === 'Failed' && <XCircle className="w-3 h-3 mr-1" />}
                          {d.paymentStatus === 'Pending' && <AlertCircle className="w-3 h-3 mr-1" />}
                          {d.paymentStatus}
                        </span>
                        
                        <div className="flex gap-2">
                          <select
                            value={d.paymentStatus}
                            onChange={(e) => handlePaymentStatusChange(d.id, e.target.value as any)}
                            disabled={updatingPayment === d.id}
                            className={`text-xs px-2 py-1 rounded border ${updatingPayment === d.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${
                              d.paymentStatus === "Paid"
                                ? "bg-green-50 border-green-200 text-green-700"
                                : d.paymentStatus === "Processing"
                                ? "bg-yellow-50 border-yellow-200 text-yellow-700"
                                : d.paymentStatus === "Failed"
                                ? "bg-red-50 border-red-200 text-red-700"
                                : "bg-gray-50 border-gray-200 text-gray-700"
                            }`}
                          >
                            <option value="Pending">Mark as Pending</option>
                            <option value="Processing">Mark as Processing</option>
                            <option value="Paid">Mark as Paid</option>
                            <option value="Failed">Mark as Failed</option>
                          </select>
                          
                          <button
                            onClick={() => viewApplicationDetails(d.id)}
                            className="p-1 text-gray-500 hover:text-emerald-600 transition"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {updatingPayment === d.id && (
                          <div className="flex items-center gap-1 text-xs text-emerald-600">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Updating...
                          </div>
                        )}
                        
                        {d.paymentId && (
                          <p className="text-xs text-gray-400 truncate max-w-[120px]">
                            ID: {d.paymentId.substring(0, 8)}...
                          </p>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                        <Users className="w-8 h-8 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          No applications found
                        </h3>
                        <p className="text-gray-600">
                          {searchTerm
                            ? `No applications match "${searchTerm}"`
                            : selectedType === "ALL"
                            ? "There are no internship applications yet."
                            : `No applications found for "${selectedType}".`
                          }
                        </p>
                      </div>
                      {(searchTerm || selectedType !== "ALL") && (
                        <button
                          onClick={() => {
                            setSearchTerm('');
                            setSelectedType('ALL');
                          }}
                          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {filtered.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="text-sm text-gray-600">
                Showing <span className="font-semibold">{filtered.length}</span> of <span className="font-semibold">{data.length}</span> applications
                {lastUpdated && (
                  <span className="ml-2 text-xs text-gray-500">
                    • Last updated: {lastUpdated}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Stats:</span>
                  <span className="ml-2 text-green-600">{stats.paid} paid</span>
                  <span className="mx-2">•</span>
                  <span className="text-yellow-600">{stats.pending} pending</span>
                  <span className="mx-2">•</span>
                  <span className="text-blue-600">{stats.processing} processing</span>
                  <span className="mx-2">•</span>
                  <span className="text-red-600">{stats.failed} failed</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
