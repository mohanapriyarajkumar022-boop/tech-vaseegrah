"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { uploadFileServer, saveInternshipApplication } from "@/server-actions/application-actions";
import SuccessPopup from '@/components/SuccessPopup';

export default function InternshipApplication() {
  const params = useParams();
  const router = useRouter();
  const [internshipType, setInternshipType] = useState("");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    course: "",
    year: "",
    skills: "",
    experience: "",
    portfolio: "",
    linkedin: "",
    whatsappNumber: "",
    internshipDuration: "",
    fromDate: "",
    toDate: "",
    resume: null as File | null,
  });
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [shouldAutoSubmit, setShouldAutoSubmit] = useState(false);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [tcChecked, setTcChecked] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [checkedTerms, setCheckedTerms] = useState({
    learning: false,
    certificate: false,
    conduct: false,
    confidentiality: false,
    plagiarism: false,
    monitoring: false,
    representation: false,
    misuse: false,
    compliance: false,
  });
  
  const allTermsChecked = Object.values(checkedTerms).every(term => term);

  // Removed savePendingApplication function since we save on form submission now

  // Check for existing application with pending payment
  useEffect(() => {
    const checkExistingApplication = async () => {
      if (typeof window !== 'undefined' && internshipType && formData.email) {
        try {
          const response = await fetch(`/api/internship/apply?email=${encodeURIComponent(formData.email)}&type=${encodeURIComponent(internshipType)}`);
          if (response.ok) {
            const applications = await response.json();
            const pendingApplication = applications.find(
              (app: any) => app.internshipType === internshipType && app.paymentStatus === 'Pending'
            );
            
            if (pendingApplication) {
              setExistingApplication(pendingApplication);
              // Prefill form if user hasn't entered data yet
              if (!formData.name && !formData.email) {
                setFormData({
                  name: pendingApplication.name || "",
                  email: pendingApplication.email || "",
                  phone: pendingApplication.phone || "",
                  college: pendingApplication.college || "",
                  course: pendingApplication.course || "",
                  year: pendingApplication.year || "",
                  skills: pendingApplication.skills || "",
                  experience: pendingApplication.experience || "",
                  portfolio: pendingApplication.portfolio || "",
                  linkedin: pendingApplication.linkedin || "",
                  whatsappNumber: pendingApplication.whatsappNumber || "",
                  internshipDuration: pendingApplication.internshipDuration || "",
                  fromDate: pendingApplication.fromDate || "",
                  toDate: pendingApplication.toDate || "",
                  resume: null,
                });
              }
            }
          }
        } catch (error) {
          console.error('Error checking existing application:', error);
        }
      }
    };
    
    if (isClient && internshipType) {
      checkExistingApplication();
    }
  }, [isClient, internshipType, formData.email]);

  // Auto-submit functionality removed since payment happens after form submission

  // Get internship type from URL
  useEffect(() => {
    if (!isClient) return;
    
    if (params && params.type) {
      const type = Array.isArray(params.type) ? params.type[0] : params.type;
      setInternshipType(decodeURIComponent(type));
    }
  }, [params, isClient]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Update form data
    const updatedFormData = {
      ...formData,
      [name]: value,
    };
    
    // If duration or start date is changed, recalculate the end date
    if (name === 'internshipDuration' || name === 'fromDate') {
      if (name === 'fromDate' && value && formData.internshipDuration) {
        updatedFormData.toDate = calculateEndDate(value, formData.internshipDuration);
      } else if (name === 'internshipDuration' && value && formData.fromDate) {
        updatedFormData.toDate = calculateEndDate(formData.fromDate, value);
      }
    }
    
    setFormData(updatedFormData);
  };

  // Function to calculate end date based on start date and duration
  const calculateEndDate = (startDate: string, duration: string): string => {
    if (!startDate || !duration) return '';
    
    const start = new Date(startDate);
    const [number, unit] = duration.split(' ');
    const durationValue = parseInt(number);
    
    let endDate = new Date(start);
    
    switch (unit) {
      case 'month':
      case 'months':
        endDate.setMonth(endDate.getMonth() + durationValue);
        break;
      case 'week':
      case 'weeks':
        endDate.setDate(endDate.getDate() + (durationValue * 7));
        break;
      case 'day':
      case 'days':
        endDate.setDate(endDate.getDate() + durationValue);
        break;
      default:
        // Default to 1 week if duration is invalid
        endDate.setDate(endDate.getDate() + 7);
    }
    
    // Format date as YYYY-MM-DD for input field
    return endDate.toISOString().split('T')[0];
  };

  const handleTcCheckboxClick = () => {
    if (!tcChecked) {
      // If checkbox is not checked, show the terms modal
      setShowTermsModal(true);
    } else {
      // If checkbox is already checked, uncheck it
      setTcChecked(false);
    }
  };
  
  const handleTermChange = (term: keyof typeof checkedTerms) => {
    setCheckedTerms(prev => ({
      ...prev,
      [term]: !prev[term]
    }));
  };
  
  const handleAcceptAllTerms = () => {
    if (allTermsChecked) {
      setTcChecked(true);
      setShowTermsModal(false);
      // Reset checked terms after accepting
      setCheckedTerms({
        learning: false,
        certificate: false,
        conduct: false,
        confidentiality: false,
        plagiarism: false,
        monitoring: false,
        representation: false,
        misuse: false,
        compliance: false,
      });
    }
  };



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({
        ...formData,
        resume: e.target.files[0],
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    if (!formData.college.trim()) newErrors.college = "College is required";
    if (!formData.course.trim()) newErrors.course = "Course is required";
    if (!formData.year.trim()) newErrors.year = "Year is required";
    if (!formData.skills.trim()) newErrors.skills = "Skills are required";
    if (!formData.internshipDuration.trim()) newErrors.internshipDuration = "Internship duration is required";
    if (!formData.fromDate.trim()) newErrors.fromDate = "Start date is required";
    if (!formData.toDate.trim()) newErrors.toDate = "End date is required"; // End date is auto-calculated but still required
    if (!formData.whatsappNumber.trim()) newErrors.whatsappNumber = "WhatsApp number is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0 && tcChecked; // Also check if T&C is accepted
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      if (!tcChecked) {
        setSubmitError("Please accept the Terms & Conditions");
      }
      return;
    }

    try {
      // Upload resume file if exists using server action
      let resumePath: string | undefined;
      if (formData.resume) {
        const arrayBuffer = await formData.resume.arrayBuffer();
        const uploadResult = await uploadFileServer(
          arrayBuffer,
          formData.resume.name,
          formData.resume.type
        );
        
        if (!uploadResult.success) {
          setSubmitError(uploadResult.error || "Failed to upload resume");
          return;
        }
        
        resumePath = uploadResult.filePath;
      }
      
      // Prepare application data with pending payment status
      const applicationData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        college: formData.college,
        course: formData.course,
        year: formData.year,
        skills: formData.skills,
        experience: formData.experience,
        portfolio: formData.portfolio,
        linkedin: formData.linkedin,
        whatsappNumber: formData.whatsappNumber,
        internshipDuration: formData.internshipDuration,
        fromDate: formData.fromDate,
        toDate: formData.toDate,
        internshipType,
        resume: resumePath,
        paymentCompleted: false, // Payment not completed yet
        paymentStatus: 'Pending' // Initially pending
      };
      
      // Save new application using server action
      const result = await saveInternshipApplication(applicationData);
      
      if (result.success && result.applicationId) {
        // Save the application ID in session storage for payment tracking
        sessionStorage.setItem('pendingApplicationId', result.applicationId);
        
        // Update existing application to trigger UI refresh
        setExistingApplication({
          ...applicationData,
          id: result.applicationId,
          paymentStatus: 'Pending'
        });
        
        // Automatically proceed to payment after successful submission
        setTimeout(() => {
          handlePayment();
        }, 500); // Small delay to allow UI to update
      } else {
        setSubmitError(result.error || "An error occurred while saving the form. Please try again.");
      }
    } catch (error) {
      setSubmitError("An error occurred while saving the form. Please try again.");
      console.error("Submission error:", error);
    }
  };

  const handlePayment = () => {
    // Validate that email exists before proceeding to payment
    if (!formData.email) {
      alert('Please enter your email address before proceeding to payment.');
      return;
    }
    
    // Save the current URL in session storage before navigating to payment
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('internshipApplicationUrl', window.location.href);
    }
    // Redirect to payment page with email, type, and additional user details as query parameters
    const params = new URLSearchParams({
      email: formData.email,
      type: internshipType,
      name: formData.name,
      phone: formData.phone,
      applicationId: sessionStorage.getItem('pendingApplicationId') || ''
    });
    router.push(`/pay?${params.toString()}`);
  };

  const getInternshipTitle = () => {
    if (!internshipType) {
      // Return a default title when internshipType is not yet available
      return 'Internship Application';
    }
    switch (internshipType.toLowerCase()) {
      case 'web-development':
        return 'Web Development';
      case 'web-app-development':
        return 'Web App Development';
      case 'ui-ux-designer':
        return 'UI/UX Designer';
      case 'data-science':
        return 'Data Science / Machine Learning';
      default:
        return internshipType;
    }
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <p className="text-gray-600">Loading application form...</p>
          </div>
        </div>
      </div>
    );
  }

  // Removed the full page success display, now using popup

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isClient ? getInternshipTitle() : 'Internship Application'} Internship Application
          </h1>
          <p className="text-gray-600">
            Complete your application by filling the form below
          </p>
        </div>

        {existingApplication && existingApplication.paymentStatus === 'Pending' && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h2 className="text-xl font-semibold text-blue-800 mb-2">Application Submitted!</h2>
            <p className="text-blue-700 mb-4">
              Your application details have been saved successfully. Redirecting to payment page...
            </p>
            <p className="text-sm text-gray-600 mt-3">
              Complete the payment to finalize your application.
            </p>
          </div>
        )}

        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-700">{submitError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          {!tcChecked && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
              <p className="text-yellow-800 font-medium">
                Please review and accept the Terms & Conditions to enable the application form.
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="name" className="block text-gray-700 font-medium mb-2">
                Full Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.name ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Enter your full name"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-gray-700 font-medium mb-2">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.email ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Enter your email"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-gray-700 font-medium mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.phone ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Enter your phone number"
              />
              {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="college" className="block text-gray-700 font-medium mb-2">
                College/University *
              </label>
              <input
                type="text"
                id="college"
                name="college"
                value={formData.college}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.college ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Enter your college/university"
              />
              {errors.college && <p className="text-red-500 text-sm mt-1">{errors.college}</p>}
            </div>

            <div>
              <label htmlFor="course" className="block text-gray-700 font-medium mb-2">
                Course/Program *
              </label>
              <input
                type="text"
                id="course"
                name="course"
                value={formData.course}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.course ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Enter your course/program"
              />
              {errors.course && <p className="text-red-500 text-sm mt-1">{errors.course}</p>}
            </div>

            <div>
              <label htmlFor="year" className="block text-gray-700 font-medium mb-2">
                Year of Study *
              </label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.year ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
              >
                <option value="">Select year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Graduate">Graduate</option>
              </select>
              {errors.year && <p className="text-red-500 text-sm mt-1">{errors.year}</p>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="skills" className="block text-gray-700 font-medium mb-2">
                Skills *
              </label>
              <textarea
                id="skills"
                name="skills"
                value={formData.skills}
                onChange={handleInputChange}
                rows={3}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.skills ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="List your relevant skills (comma separated)"
              ></textarea>
              {errors.skills && <p className="text-red-500 text-sm mt-1">{errors.skills}</p>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="experience" className="block text-gray-700 font-medium mb-2">
                Previous Experience (if any)
              </label>
              <textarea
                id="experience"
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                rows={3}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed border-gray-300" : "border-gray-300 focus:ring-blue-200"
                }`}
                placeholder="Describe any previous experience or projects"
              ></textarea>
            </div>

            <div>
              <label htmlFor="portfolio" className="block text-gray-700 font-medium mb-2">
                Portfolio Link (if any)
              </label>
              <input
                type="url"
                id="portfolio"
                name="portfolio"
                value={formData.portfolio}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed border-gray-300" : "border-gray-300 focus:ring-blue-200"
                }`}
                placeholder="https://your-portfolio.com"
              />
            </div>

            <div>
              <label htmlFor="linkedin" className="block text-gray-700 font-medium mb-2">
                LinkedIn Profile (if any)
              </label>
              <input
                type="url"
                id="linkedin"
                name="linkedin"
                value={formData.linkedin}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed border-gray-300" : "border-gray-300 focus:ring-blue-200"
                }`}
                placeholder="https://linkedin.com/in/your-profile"
              />
            </div>

            <div>
              <label htmlFor="whatsappNumber" className="block text-gray-700 font-medium mb-2">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                id="whatsappNumber"
                name="whatsappNumber"
                value={formData.whatsappNumber}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.whatsappNumber ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Enter your WhatsApp number"
              />
              {errors.whatsappNumber && <p className="text-red-500 text-sm mt-1">{errors.whatsappNumber}</p>}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="resume" className="block text-gray-700 font-medium mb-2">
                Resume/CV *
              </label>
              <input
                type="file"
                id="resume"
                name="resume"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed border-gray-300" : "border-gray-300 focus:ring-blue-200"
                }`}
              />
              <p className="text-sm text-gray-500 mt-1">
                Upload your resume in PDF, DOC, or DOCX format
              </p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Internship Duration</h3>
            </div>

            <div>
              <label htmlFor="internshipDuration" className="block text-gray-700 font-medium mb-2">
                Duration *
              </label>
              <select
                id="internshipDuration"
                name="internshipDuration"
                value={formData.internshipDuration}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.internshipDuration ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
              >
                <option value="">Select duration</option>
                <option value="1 week">1 week</option>
                <option value="2 weeks">2 weeks</option>
                <option value="3 weeks">3 weeks</option>
                <option value="4 weeks">4 weeks</option>
                <option value="5 weeks">5 weeks</option>
                <option value="6 weeks">6 weeks</option>
                <option value="7 weeks">7 weeks</option>
                <option value="8 weeks">8 weeks</option>
              </select>
              {errors.internshipDuration && <p className="text-red-500 text-sm mt-1">{errors.internshipDuration}</p>}
            </div>

            <div>
              <label htmlFor="fromDate" className="block text-gray-700 font-medium mb-2">
                Start Date *
              </label>
              <input
                type="date"
                id="fromDate"
                name="fromDate"
                value={formData.fromDate}
                onChange={handleInputChange}
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.fromDate ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
              />
              {errors.fromDate && <p className="text-red-500 text-sm mt-1">{errors.fromDate}</p>}
            </div>

            <div>
              <label htmlFor="toDate" className="block text-gray-700 font-medium mb-2">
                End Date * <span className="text-xs text-gray-500">(auto-calculated based on duration)</span>
              </label>
              <input
                type="date"
                id="toDate"
                name="toDate"
                value={formData.toDate}
                onChange={handleInputChange} // Still allow manual override if needed
                disabled={!tcChecked}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  !tcChecked ? "bg-gray-100 cursor-not-allowed" : (errors.toDate ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-blue-200")
                }`}
                placeholder="Automatically calculated"
              />
              {errors.toDate && <p className="text-red-500 text-sm mt-1">{errors.toDate}</p>}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-end">
            <Link 
              href="/internship" 
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium text-center hover:bg-gray-50"
            >
              Cancel
            </Link>
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="tc-checkbox"
                  checked={tcChecked}
                  onChange={handleTcCheckboxClick}
                  className="mt-1"
                />
                <label htmlFor="tc-checkbox" className="text-sm text-gray-700">
                  I agree to the{' '}
                  <button 
                    type="button" 
                    onClick={() => setShowTermsModal(true)}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Terms & Conditions
                  </button>
                  {' '}and certify that the information provided is accurate.
                </label>
              </div>
              
              <button
                type="submit"
                disabled={!tcChecked}
                className={`px-6 py-3 rounded-lg font-medium text-white ${tcChecked ? 'bg-[#2e4369] hover:bg-[#1d2b45] cursor-pointer' : 'bg-gray-400 cursor-not-allowed'}`}
              >
                Submit and Pay
              </button>
            </div>
          </div>
        </form>
        {/* Success popup is not needed since we redirect to payment immediately after submission */}
        
        {/* Terms & Conditions Modal */}
        {showTermsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl max-h-[80vh] overflow-y-auto w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">Terms & Conditions</h2>
                  <button 
                    onClick={() => setShowTermsModal(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    &times;
                  </button>
                </div>
                
                <div className="prose max-w-none text-gray-700">
                  <p className="mb-3"><strong>Internship Policy – Tech Vaseegrah</strong></p>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="learning"
                      checked={checkedTerms.learning}
                      onChange={() => handleTermChange('learning')}
                      className="mt-1"
                    />
                    <label htmlFor="learning" className="text-gray-700">
                      Tech Vaseegrah offers internships strictly for learning, skill development, and real-world industry exposure. Our internship programs are not employment and do not guarantee a job, stipend, or any form of compensation unless clearly stated in writing.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="certificate"
                      checked={checkedTerms.certificate}
                      onChange={() => handleTermChange('certificate')}
                      className="mt-1"
                    />
                    <label htmlFor="certificate" className="text-gray-700">
                      Enrollment, registration, or payment alone does not entitle any candidate to an internship certificate. Certificates are issued only after the intern successfully completes the full internship duration and meets all performance, attendance, and task-completion requirements.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="conduct"
                      checked={checkedTerms.conduct}
                      onChange={() => handleTermChange('conduct')}
                      className="mt-1"
                    />
                    <label htmlFor="conduct" className="text-gray-700">
                      All interns must follow assigned schedules, complete tasks on time, actively participate in projects, and maintain professional conduct. Inactivity, missed deadlines, lack of effort, or unprofessional behavior will be considered non-performance.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="confidentiality"
                      checked={checkedTerms.confidentiality}
                      onChange={() => handleTermChange('confidentiality')}
                      className="mt-1"
                    />
                    <label htmlFor="confidentiality" className="text-gray-700">
                      All materials, documents, software, designs, data, client information, and internal content shared during the internship are confidential and remain the property of Tech Vaseegrah. Interns are strictly prohibited from sharing, copying, publishing, or misusing any company or client information during or after the internship.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="plagiarism"
                      checked={checkedTerms.plagiarism}
                      onChange={() => handleTermChange('plagiarism')}
                      className="mt-1"
                    />
                    <label htmlFor="plagiarism" className="text-gray-700">
                      Plagiarism, fabricated work, or submitting AI-generated output as original work is strictly prohibited and will result in immediate termination without certificate eligibility.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="monitoring"
                      checked={checkedTerms.monitoring}
                      onChange={() => handleTermChange('monitoring')}
                      className="mt-1"
                    />
                    <label htmlFor="monitoring" className="text-gray-700">
                      Tech Vaseegrah reserves the right to monitor intern performance, evaluate submissions, and terminate the internship at any time without notice in cases of non-performance, misconduct, breach of confidentiality, or violation of company policies.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="representation"
                      checked={checkedTerms.representation}
                      onChange={() => handleTermChange('representation')}
                      className="mt-1"
                    />
                    <label htmlFor="representation" className="text-gray-700">
                      Interns are not authorized to represent Tech Vaseegrah, contact clients, make commitments, or communicate on behalf of the company unless explicitly approved.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="misuse"
                      checked={checkedTerms.misuse}
                      onChange={() => handleTermChange('misuse')}
                      className="mt-1"
                    />
                    <label htmlFor="misuse" className="text-gray-700">
                      Any misuse of company systems, communication platforms, or intellectual property will result in immediate removal from the program.
                    </label>
                  </div>
                  
                  <div className="mb-3 flex items-start gap-2">
                    <input 
                      type="checkbox" 
                      id="compliance"
                      checked={checkedTerms.compliance}
                      onChange={() => handleTermChange('compliance')}
                      className="mt-1"
                    />
                    <label htmlFor="compliance" className="text-gray-700">
                      By enrolling in the internship, the intern agrees to follow all rules, evaluation criteria, timelines, and ethical standards set by Tech Vaseegrah. Failure to comply will result in disqualification from certification and program benefits.
                    </label>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowTermsModal(false);
                      // Reset checked terms if user closes without agreeing
                      setCheckedTerms({
                        learning: false,
                        certificate: false,
                        conduct: false,
                        confidentiality: false,
                        plagiarism: false,
                        monitoring: false,
                        representation: false,
                        misuse: false,
                        compliance: false,
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={handleAcceptAllTerms}
                    disabled={!allTermsChecked}
                    className={`px-4 py-2 rounded-lg text-white ${allTermsChecked ? 'bg-[#2e4369] hover:bg-[#1d2b45]' : 'bg-gray-400 cursor-not-allowed'}`}
                  >
                    I Agree
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}