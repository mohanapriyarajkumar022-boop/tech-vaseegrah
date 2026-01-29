"use client";
import avatar1 from "@/assets/k.png";
import avatar2 from "@/assets/j.jpg";
import avatar3 from "@/assets/v.jpg";
import avatar4 from "@/assets/b.png";
import avatar5 from "@/assets/s1.png";
import avatar6 from "@/assets/m.png";
import avatar7 from "@/assets/a.jpg";
import avatar8 from "@/assets/f.png";
//import avatar9 from "@/assets/j-l.jpg";
import avatar9 from "@/assets/p.jpg";
import avatar10 from "@/assets/s.png";

import Image from "next/image";
import { twMerge } from "tailwind-merge";
import { motion } from "framer-motion";
import React from "react";

const testimonials = [
  {
    text: " I successfully completed my internship at Tech Vaseegrah, and it was a very valuable learning experience. During my internship, I gained practical knowledge in areas such as business software, finance concepts, and digital marketing activities including blogging and content creation. The team was supportive and provided clear guidance, which helped me understand real-world business processes. Overall, Tech Vaseegrah is a great place for students to learn, grow, and gain industry exposure.And finally I thank Tech Vaseegrah for this wonderful opportunity.",
    imageSrc: avatar1.src,
    name: "Kukan G.k",
    username: "",
  },
  {
    text: "I contacted Tech Vaseegrah for a custom PhonePe payment integration on our website... their team delivered the work on time with all test cases properly covered. The integration is working smoothly without any issues...I am fully satisfied with their technical knowledge. I strongly recommend them for any kind of automation work or custom app development. Great experience overall.",
    imageSrc: avatar2.src,
    name: "Jeganath Maruthai",
    username: "",
  },
  {
    text: "We have recently migrated our website from WooCommerce to Shopify. We have explored multiple vendors and finally decided to go with Tech Vaseegrah and it’s one of the best decisions we have made for our business. Hats off to Manikandan from their web development team for understanding our pain points in our old website and helping us build the new Webiste.",
    imageSrc: avatar3.src,
    name: "Vignesh Palanichamy",
    username: "",
  },
  {
    text: "I recently subscribed to F3 engine for my website. The application was very useful for my business. Now I can dispatch more orders in a single day. Thank You Tech Vaseegrah!🙏🏼 keep supporting business owners💪🏼",
    imageSrc: avatar4.src,
    name: "Balaji",
    username: "",
  },
  {
    text: "The team at Tech Vaseegrah was professional and quick. They handled everything, from design to setup, and made it super easy for me. The website turned out amazing!",
    imageSrc: avatar5.src,
    name: "Shanmuga priya",
    username: "",
  },
  {
    text: "Excellent session.. The AI concepts were clearly explained, and the interactive exercises were helpful..learned a lot and appreciated the practical applications discusses and used.The workshop was well-organized, and i used to know lot of things like V0 , github, so many new things..wherever I stucked the team helped me especially RAJESH sir.thanks you so much for 3 day workshop.",
    imageSrc: avatar6.src,
    name: "Madhu Madhu",
    username: "",
  },
  {
    text: "Tech Vaseegrah is an affordable website development company. Mr. Manikandan works very professionally and delivers exactly what I need.",
    imageSrc: avatar7.src,
    name: "ArunKumar T",
    username: "",
  },
  {
    text: "I had a great learning experience as an intern at Tech Vaseegrah. I got hands-on exposure to real-time projects. This internship helped me improve my technical skills and confidence. Thankful for the opportunity.",
    imageSrc: avatar8.src,
    name: "Fizzah Sadhira",
    username: "",
  },
  {
    text: " Tech Vaseegrah did a great job on my website. They understood what I needed and made it look professional and easy to use. I’m really happy with their work",
    imageSrc: avatar9.src,
    name: "Prabu shankar",
    username: "",
  },
  {
    text: "I attended the three days workshop in tech vaseegrah .I feel that I can do anything like creating a web site i feel very proud at the moment.It show who am I. Thank you.",
    imageSrc: avatar10.src,
    name: "Sushanth",
    username: "",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

const TestimonialsColumn = (props: {
  className?: string;
  testimonials: typeof testimonials;
  duration?: number;
}) => (
  <div className={props.className}>
    <motion.div
      animate={{
        translateY: "-50%",
      }}
      transition={{
        duration: props.duration || 10,
        repeat: Infinity,
        ease: "linear",
        repeatType: "loop",
      }}
      className="flex flex-col gap-6 pb-6"
    >
      {[...new Array(2)].fill(0).map((_, index) => (
        <React.Fragment key={index}>
          {props.testimonials.map(({ text, imageSrc, name, username }) => (
            <div key={name} className="card"> {/* Added key prop here */}
              <div>{text}</div>
              <div className="flex items-center gap-2 mt-5">
                <Image
                  src={imageSrc}
                  alt={name}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full"
                />
                <div className="flex flex-col">
                  <div className="font-medium tracking-tight leading-5">
                    {name}
                  </div>
                  <div className="leading-5 tracking-tight">{username}</div>
                </div>
              </div>
            </div>
          ))}
        </React.Fragment>
      ))}
    </motion.div>
  </div>
);

export const Testimonials = () => {
  return (
    <section className="bg-white py-20">
      <div className="container">
        <div className="section-heading">
          <div className="flex justify-center">
            <div className="tag">TESTIMONIALS</div>
          </div>
          <h2 className="section-title mt-5">What our <span className="text-green-700">users</span> say</h2>
          <p className="section-description mt-5">
            From intuitive design to powerful features, our app has become an
            essential tool for users around the world.
          </p>
        </div>
        <div className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[738px] overflow-hidden">
          <TestimonialsColumn testimonials={firstColumn} duration={15} />
          <TestimonialsColumn
            testimonials={secondColumn}
            className="hidden md:block"
            duration={19}
          />
          <TestimonialsColumn
            testimonials={thirdColumn}
            className="hidden lg:block"
            duration={17}
          />
        </div>
      </div>
    </section>
  );
};

