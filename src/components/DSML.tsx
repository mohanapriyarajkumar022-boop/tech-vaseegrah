"use client";
import React, { useState } from "react";
const today = new Date().toISOString().split("T")[0]
import SuccessPopup from "./SuccessPopup";


const DSMLForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    department: "", // B.E CSE, B.Tech IT
    internshipType: "Data Science/ Machine Learning",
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

//  const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();

//   try {
//     const response = await fetch("http://localhost:5000/register", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify(formData),
//     }); 

//     setShowPopup(true);
//      setFormData({
//       name: "",
//       email: "",
//       phone: "",
//       college: "",
//       department: "",
//       internshipType: "Data Science/ Machine Learning",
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
      internshipType: "DSML",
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
        Data Science/ Machine Learning Internship Registration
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

export default DSMLForm;





// "use client";
// import React, { useState, useEffect } from "react";
// import SuccessPopup from "./SuccessPopup";

// const today = new Date().toISOString().split("T")[0];

// type Booking = {
//   fromDate: string;
//   toDate: string;
//   weeks: number;
// };

// const DSMLForm = () => {
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     college: "",
//     department: "",
//     internshipType: "Data Science/ Machine Learning",
//     TimePeriod: "",
//     fromDate: "",
//     toDate: "",
//   });

//   const [showPopup, setShowPopup] = useState(false);
//   const [errorPopup, setErrorPopup] = useState("");

//   /* ---------------- STORAGE HELPERS ---------------- */
//   const getBookings = (): Booking[] => {
//     const data = localStorage.getItem("dsml_bookings");
//     return data ? JSON.parse(data) : [];
//   };

//   const saveBooking = (booking: Booking) => {
//     const bookings = getBookings();
//     bookings.push(booking);
//     localStorage.setItem("dsml_bookings", JSON.stringify(bookings));
//   };

//   const isOverlap = (
//     s1: Date,
//     e1: Date,
//     s2: Date,
//     e2: Date
//   ): boolean => {
//     return s1 <= e2 && s2 <= e1;
//   };

//   /* -------- AUTO REMOVE EXPIRED PERIODS -------- */
//   useEffect(() => {
//     const now = new Date(today);
//     const valid = getBookings().filter(
//       (b) => new Date(b.toDate) >= now
//     );
//     localStorage.setItem("dsml_bookings", JSON.stringify(valid));
//   }, []);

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
//       }

//       return updated;
//     });
//   };

//   /* ---------------- SUBMIT ---------------- */
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     const newStart = new Date(formData.fromDate);
//     const newEnd = new Date(formData.toDate);
//     const weeks = parseInt(formData.TimePeriod);

//     for (const b of getBookings()) {
//       if (
//         isOverlap(
//           newStart,
//           newEnd,
//           new Date(b.fromDate),
//           new Date(b.toDate)
//         )
//       ) {
//         setErrorPopup(
//           `Internship not available for this period (${b.weeks} week${
//             b.weeks > 1 ? "s" : ""
//           }).`
//         );
//         return;
//       }
//     }

//     saveBooking({
//       fromDate: formData.fromDate,
//       toDate: formData.toDate,
//       weeks,
//     });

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
//       internshipType: "Data Science/ Machine Learning",
//       TimePeriod: "",
//       fromDate: "",
//       toDate: "",
//     });
//   };

//   /* ---------------- UI ---------------- */
//   return (
//     <div className="max-w-[500px] mx-auto my-[50px] p-[30px] bg-[#f9f9f9] border-2 border-[#ccc] rounded-[12px] shadow-md font-['Segoe_UI',sans-serif]">
//       <p className="text-center mb-[30px] text-[16px]">
//         <span className="font-bold">
//           Welcome to{" "}
//           <span className="text-[#006400]">Tech</span>
//           <span className="text-[#9ACD32]">Vaseegrah</span>
//         </span>
//       </p>

//       <form onSubmit={handleSubmit} className="flex flex-col gap-[20px]">
//         {[
//           { name: "name", label: "Full Name *", ph: "Enter Your Name" },
//           { name: "email", label: "Email *", ph: "Enter Your Mail ID" },
//           { name: "phone", label: "Phone Number *", ph: "Enter Your Mobile Number" },
//           { name: "college", label: "College Name *", ph: "Enter Your College Name" },
//           {
//             name: "department",
//             label: "Department *",
//             ph: "Enter Your Department (e.g., B.Tech IT)",
//           },
//         ].map((f) => (
//           <div className="flex flex-col" key={f.name}>
//             <label className="mb-[5px] font-semibold text-[#333]">
//               {f.label}
//             </label>
//             <input
//               type="text"
//               name={f.name}
//               value={(formData as any)[f.name]}
//               onChange={handleChange}
//               placeholder={f.ph}
//               required
//               className="p-[10px] border border-[#ccc] rounded-[6px]"
//             />
//           </div>
//         ))}

//         <div className="flex flex-col">
//           <label className="mb-[5px] font-semibold text-[#333]">
//             Time Period *
//           </label>
//           <select
//             name="TimePeriod"
//             value={formData.TimePeriod}
//             onChange={handleChange}
//             required
//             className="p-[10px] border border-[#ccc] rounded-[6px]"
//           >
//             <option value="" disabled>
//               Select duration
//             </option>
//             <option value="1">1 Week</option>
//             <option value="2">2 Weeks</option>
//             <option value="4">4 Weeks</option>
//             <option value="6">6 Weeks</option>
//             <option value="8">8 Weeks</option>
//           </select>
//         </div>

//         <div className="flex flex-col">
//           <label className="mb-[5px] font-semibold text-[#333]">
//             Internship Duration - From Date *
//           </label>
//           <input
//             type="date"
//             name="fromDate"
//             min={today}
//             value={formData.fromDate}
//             onChange={handleChange}
//             required
//             className="p-[10px] border border-[#ccc] rounded-[6px]"
//           />
//         </div>

//         <div className="flex flex-col">
//           <label className="mb-[5px] font-semibold text-[#333]">
//             Internship Duration - To Date *
//           </label>
//           <input
//             type="date"
//             name="toDate"
//             value={formData.toDate}
//             readOnly
//             className="p-[10px] border border-[#ccc] rounded-[6px] bg-gray-100"
//           />
//         </div>

//         <button className="bg-green-700 text-white py-[12px] rounded-[8px]">
//           Apply Now
//         </button>
//       </form>

//       <SuccessPopup visible={showPopup} onClose={() => setShowPopup(false)} />

//       {errorPopup && (
//         <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
//           <div className="bg-white p-6 rounded shadow">
//             <p className="text-red-600 font-semibold mb-4">{errorPopup}</p>
//             <button
//               onClick={() => setErrorPopup("")}
//               className="bg-red-600 text-white px-4 py-1 rounded"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DSMLForm;
