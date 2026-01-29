"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

// Define the internship card data type
type InternshipCard = {
  title: string;
  description: string;
  src: string;
  type: string; // Used for URL routing
};

// Internship card data
const internshipCards: InternshipCard[] = [
  {
    title: "Web Development",
    description: "Learn to build responsive and dynamic websites using modern technologies",
    src: "/assets/images/boost.png",
    type: "web-development"
  },
  {
    title: "Web App Development",
    description: "Develop full-stack web applications with advanced functionality",
    src: "/assets/images/web-app.png",
    type: "web-app-development"
  },
  {
    title: "UI/UX Designer",
    description: "Create intuitive and engaging user interfaces and experiences",
    src: "/assets/images/ui-ux-eye.png",
    type: "ui-ux-designer"
  },
  {
    title: "Data Science / Machine Learning",
    description: "Analyze data and build predictive models using ML techniques",
    src: "/assets/images/data-sci.png",
    type: "data-science"
  }
];

export default function InternshipCards() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {internshipCards.map((card, index) => (
          <motion.div
            key={index}
            className="bg-white rounded-xl shadow-lg overflow-hidden border border-green-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="p-2">
              <Image
                src={card.src}
                width={400}
                height={200}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                alt={card.title}
                className="w-full h-48 object-cover rounded-lg"
              />
            </div>
            <div className="p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-2">{card.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{card.description}</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <Link 
                  href={`/internship/apply/${card.type}`}
                  className="flex-1 bg-green-600 text-white text-center py-2 px-3 rounded-lg font-medium hover:bg-green-700 transition-colors text-sm"
                >
                  Apply
                </Link>
                <Link 
                  href={`/internship/apply/${card.type}`}
                  className="flex-1 border border-green-600 text-green-600 text-center py-2 px-3 rounded-lg font-medium hover:bg-green-50 transition-colors text-sm"
                >
                  More
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}