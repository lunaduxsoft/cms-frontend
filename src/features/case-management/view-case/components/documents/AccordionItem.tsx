import { ChevronDown, ChevronUp } from "lucide-react";
import React from "react";

const AccordionItem: React.FC<{
  label: string;
  children: React.ReactNode;
  isOpen: boolean;
  doc: number;
  toggleAccordion: (label: string) => void;
}> = ({ label, children, isOpen, toggleAccordion, doc }) => {
  return (
    <div className="border-">
      <button
        type="button"
        className={`w-full flex justify-between items-center py-3 border-b cursor-pointer ${
          isOpen ? "border-primary" : ""
        }`}
        onClick={() => toggleAccordion(label)}
      >
        <span className={`${isOpen ? "text-primary" : ""}`}>
          Documents by {label} ({doc})
        </span>
        <span
          className={` h-8 w-8 rounded-full flex justify-center items-center ${
            isOpen
              ? "border border-[#BED5FF] bg-[#F0F4FB] text-primary"
              : "bg-[#F7F8F7] text-[#5F6368]"
          }`}
        >
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </span>
      </button>
      <div
        className={`transition-all ${
          isOpen
            ? "max-h-[1000px] pt-4 visible opacity-100"
            : "max-h-0 invisible opacity-0"
        }`}
      >
        <div className="max-h-[calc(100vh - 200px)] overflow-y-auto">
          {isOpen && children}
        </div>
      </div>
    </div>
  );
};

export default AccordionItem;
