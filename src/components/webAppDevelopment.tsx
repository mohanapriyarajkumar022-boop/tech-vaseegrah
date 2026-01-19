"use client";
import React, { useState } from "react";
const today = new Date().toISOString().split("T")[0]
import SuccessPopup from "./SuccessPopup";


const WebAppDevForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    department: "", // B.E CSE, B.Tech IT
    internshipType: "WebApp Development",
    TimePeriod: "",
    fromDate: "",     
    toDate: "",
  });

  const [showPopup, setShowPopup] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
  
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
  
      // Auto calculate toDate if both fromDate and TimePeriod exist
      if ((name === "fromDate" || name === "TimePeriod") && updated.fromDate && updated.TimePeriod) {
        const weeks = parseInt(updated.TimePeriod); // "2 Weeks" => 2
        const from = new Date(updated.fromDate);
        const to = new Date(from);
        to.setDate(from.getDate() + weeks * 7);
        updated.toDate = to.toISOString().split("T")[0]; // format to yyyy-mm-dd
      }
  
      return updated;
    });
  };
 
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
  
//     try {
//       const response = await fetch("http://localhost:5000/register", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify(formData),
//       });

//     setShowPopup(true);
//      setFormData({
//       name: "",
//       email: "",
//       phone: "",
//       college: "",
//       department: "",
//       internshipType: "WebApp Development",
//       TimePeriod: "",
//       fromDate: "",     
//       toDate: "",
//     });

  
//   } catch (error) {
//     console.error("❌ Submission error:", error);
//     alert("Something went wrong!");
//   }
// };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const scriptURL = "https://script.google.com/macros/s/AKfycbzVVYSEsChfpG8vQM37BxULAfHA019HfApfnP2brvtiSwjrQM6IV2C7EiylI9Rdwwzl/exec"; // paste from deploy page

  const form = new FormData();
  Object.entries(formData).forEach(([key, value]) => form.append(key, value));

  try {
    await fetch(scriptURL, {
      method: "POST",
      mode: "no-cors",
      body: form,
    });

    setShowPopup(true);
    setFormData({
      name: "",
      email: "",
      phone: "",
      college: "",
      department: "",
      internshipType: "WebApp Development",
      TimePeriod: "",
      fromDate: "",
      toDate: "",
    });
  } catch (error) {
    console.error("Error submitting form:", error);
  }
};



  return (
    <div className="max-w-[500px] mx-auto my-[50px] p-[30px] bg-[#f9f9f9] border-2 border-[#ccc] rounded-[12px] shadow-md font-['Segoe_UI',sans-serif]">
      {/* <h2 className="text-center text-[28px] font-bold mb-[10px] text-[#222]">
        WebApp Development Internship Registration
      </h2> */}

      <p className="text-center mb-[30px] text-[16px]">
        <span className="font-bold">
          <span>Welcome to </span>
          <span className="text-[#006400]">Tech</span>
          <span className="text-[#9ACD32]">Vaseegrah</span>
        </span>
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-[20px]">
        {[
          { name: "name", label: "Full Name *", placeholder: "Enter Your Name" },
          { name: "email", label: "Email *", placeholder: "Enter Your Mail ID" },
          { name: "phone", label: "Phone Number *", placeholder: "Enter Your Mobile Number" },
          { name: "college", label: "College Name *", placeholder: "Enter Your College Name" },
          { name: "department", label: "Department *", placeholder: "Enter Your Department (e.g., B.Tech IT)" },
        

        ].map(({ name, label, placeholder }) => (
          <div className="flex flex-col" key={name}>
            <label className="mb-[5px] font-semibold text-[#333]">{label}</label>
            <input
              type="text"
              name={name}
              value={formData[name as keyof typeof formData]}
              onChange={handleChange}
              placeholder={placeholder}
              required
              className="p-[10px] px-[12px] border border-[#ccc] rounded-[6px] text-[15px] outline-none focus:border-[#007bff] transition-all duration-300"
            />
            
          </div>
        ))}

    <div className="flex flex-col">
    <label className="mb-[5px] font-semibold text-[#333]">Time Period *</label>
    <select
      name="TimePeriod"
      value={formData.TimePeriod}
      onChange={(e) =>
        setFormData((prev) => ({ ...prev, TimePeriod: e.target.value }))
      }
      required
      className="p-[10px] px-[12px] border border-[#ccc] rounded-[6px] text-[15px] outline-none focus:border-[#007bff] transition-all duration-300"
    >
      <option value="" disabled>Select duration</option>
      <option value="1 Weeks">1 Weeks</option>
      <option value="2 Weeks">2 Weeks</option>
      <option value="4 Weeks">4 Weeks</option>
      <option value="6 Weeks">6 Weeks</option>
      <option value="8 Weeks">8 Weeks</option>
    </select>
  </div>

<div className="flex flex-col">
  <label className="mb-[5px] font-semibold text-[#333]">
    Internship Duration - From Date *
  </label>
  <input
    type="date"
    name="fromDate"
    value={formData.fromDate}
    onChange={handleChange}
    required
    min={today}
    className="p-[10px] px-[12px] border border-[#ccc] rounded-[6px] text-[15px] outline-none focus:border-[#007bff] transition-all duration-300"
  />
</div>

<div className="flex flex-col">
  <label className="mb-[5px] font-semibold text-[#333]">
    Internship Duration - To Date *
  </label>
  <input
  type="date"
  name="toDate"
  value={formData.toDate}
  onChange={handleChange}
  required
  readOnly
  className="..."
/>

</div>

        <button
          type="submit"
          className="bg-green-700 text-white py-[12px] px-4 text-[16px] rounded-[8px]"
        >
          Apply Now
        </button>
      </form>
      <SuccessPopup message="Form submitted successfully!" isVisible={showPopup} onClose={() => setShowPopup(false)} />

    </div>
  );
};
 
export default WebAppDevForm;




// "use client";
// import React, { useEffect, useState } from "react";
// import SuccessPopup from "./SuccessPopup";

// const today = new Date().toISOString().split("T")[0];

// type BlockedRange = {
//   fromDate: string;
//   toDate: string;
//   weeks: number;
//   type: string;
// };

// const WebAppDevForm = () => {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     college: "",
//     department: "",
//     internshipType: "WebApp Development",
//     TimePeriod: "",
//     fromDate: "",
//     toDate: "",
//   });

//   const [showPopup, setShowPopup] = useState(false);
//   const [errorPopup, setErrorPopup] = useState("");

//   /* ---------------- REMOVE EXPIRED RANGES ---------------- */
//   useEffect(() => {
//     const stored = localStorage.getItem("blockedInternships");
//     if (!stored) return;

//     const ranges: BlockedRange[] = JSON.parse(stored);
//     const todayDate = new Date(today);

//     const active = ranges.filter(
//       (r) => new Date(r.toDate) >= todayDate
//     );

//     localStorage.setItem("blockedInternships", JSON.stringify(active));
//   }, []);

//   /* ---------------- CHECK DATE OVERLAP ---------------- */
//   const isBlocked = (from: string, to: string) => {
//     const stored = localStorage.getItem("blockedInternships");
//     if (!stored) return null;

//     const ranges: BlockedRange[] = JSON.parse(stored);
//     const newFrom = new Date(from);
//     const newTo = new Date(to);

//     for (const r of ranges) {
//       if (r.type !== "WebApp Development") continue;

//       const existingFrom = new Date(r.fromDate);
//       const existingTo = new Date(r.toDate);

//       if (newFrom <= existingTo && newTo >= existingFrom) {
//         return r.weeks;
//       }
//     }
//     return null;
//   };

//   /* ---------------- HANDLE CHANGE ---------------- */
//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
//   ) => {
//     const { name, value } = e.target;

//     setFormData((prev) => {
//       const updated = { ...prev, [name]: value };

//       if (
//         (name === "fromDate" || name === "TimePeriod") &&
//         updated.fromDate &&
//         updated.TimePeriod
//       ) {
//         const weeks = parseInt(updated.TimePeriod);
//         const from = new Date(updated.fromDate);
//         const to = new Date(from);
//         to.setDate(from.getDate() + weeks * 7);
//         updated.toDate = to.toISOString().split("T")[0];

//         const blockedWeeks = isBlocked(
//           updated.fromDate,
//           updated.toDate
//         );

//         if (blockedWeeks) {
//           setErrorPopup(
//             `Internship not available for this period (${blockedWeeks} week${
//               blockedWeeks > 1 ? "s" : ""
//             }).`
//           );
//           updated.fromDate = "";
//           updated.toDate = "";
//         } else {
//           setErrorPopup("");
//         }
//       }

//       return updated;
//     });
//   };

//   /* ---------------- HANDLE SUBMIT ---------------- */
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     const weeks = parseInt(formData.TimePeriod);
//     const blocked = isBlocked(formData.fromDate, formData.toDate);

//     if (blocked) {
//       setErrorPopup(
//         `Internship not available for this period (${blocked} week${
//           blocked > 1 ? "s" : ""
//         }).`
//       );
//       return;
//     }

//     const stored = localStorage.getItem("blockedInternships");
//     const ranges: BlockedRange[] = stored ? JSON.parse(stored) : [];

//     ranges.push({
//       fromDate: formData.fromDate,
//       toDate: formData.toDate,
//       weeks,
//       type: "WebApp Development",
//     });

//     localStorage.setItem("blockedInternships", JSON.stringify(ranges));

//     /* ---- GOOGLE SCRIPT SUBMIT ---- */
//     const scriptURL =
//       "https://script.google.com/macros/s/AKfycbzVVYSEsChfpG8vQM37BxULAfHA019HfApfnP2brvtiSwjrQM6IV2C7EiylI9Rdwwzl/exec";

//     const form = new FormData();
//     Object.entries(formData).forEach(([k, v]) => form.append(k, v));

//     await fetch(scriptURL, {
//       method: "POST",
//       mode: "no-cors",
//       body: form,
//     });

//     setShowPopup(true);
//     setFormData({
//       name: "",
//       email: "",
//       phone: "",
//       college: "",
//       department: "",
//       internshipType: "WebApp Development",
//       TimePeriod: "",
//       fromDate: "",
//       toDate: "",
//     });
//   };

//   /* ---------------- UI ---------------- */
//   return (
//     <div className="max-w-[500px] mx-auto my-[50px] p-[30px] bg-[#f9f9f9] border rounded-[12px]">
//       <p className="text-center mb-6 font-bold">
//         <span className="text-[#006400]">Tech</span>
//         <span className="text-[#9ACD32]">Vaseegrah</span>
//       </p>

//       {errorPopup && (
//         <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
//           ❌ {errorPopup}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="flex flex-col gap-4">
//         {["name", "email", "phone", "college", "department"].map((field) => (
//           <input
//             key={field}
//             name={field}
//             placeholder={field.toUpperCase()}
//             value={(formData as any)[field]}
//             onChange={handleChange}
//             required
//             className="p-2 border rounded"
//           />
//         ))}

//         <select
//           name="TimePeriod"
//           value={formData.TimePeriod}
//           onChange={handleChange}
//           required
//           className="p-2 border rounded"
//         >
//           <option value="">Select Duration</option>
//           <option value="1 Weeks">1 Week</option>
//           <option value="2 Weeks">2 Weeks</option>
//           <option value="4 Weeks">4 Weeks</option>
//           <option value="6 Weeks">6 Weeks</option>
//           <option value="8 Weeks">8 Weeks</option>
//         </select>

//         <input
//           type="date"
//           name="fromDate"
//           min={today}
//           value={formData.fromDate}
//           onChange={handleChange}
//           required
//           className="p-2 border rounded"
//         />

//         <input
//           type="date"
//           name="toDate"
//           value={formData.toDate}
//           readOnly
//           className="p-2 border rounded bg-gray-100"
//         />

//         <button className="bg-green-700 text-white py-2 rounded">
//           Apply Now
//         </button>
//       </form>

//       <SuccessPopup visible={showPopup} onClose={() => setShowPopup(false)} />
//     </div>
//   );
// };

// export default WebAppDevForm;
