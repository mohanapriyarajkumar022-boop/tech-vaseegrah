"use client";
import { InternHead } from "@/sections/InternHead";
import InternPhotos from "@/sections/InternPhotos";
import InternJobTitle from "@/sections/InternJobTitle";
import InternshipBenefits from "@/sections/InternshipBenefits";
import Workshop from "@/sections/WorkShop";
import InternshipCards from "@/components/InternshipCards";

export default function InternshipPage() {
  return (
    <div>
      <InternHead />
      <InternPhotos />
      <Workshop />
      <InternJobTitle />
      <InternshipCards />
      <InternshipBenefits />
    </div>
  );
}