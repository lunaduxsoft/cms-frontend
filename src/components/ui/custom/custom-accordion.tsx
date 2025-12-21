import React, { useState, createContext, useContext, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface AccordionContextValue {
  expandedSections: string[];
  toggleAccordion: (key: string) => void;
}
const AccordionContext = createContext<AccordionContextValue | null>(null);

export const useAccordionContext = () => {
  const ctx = useContext(AccordionContext);
  if (!ctx) {
    throw new Error("AccordionItem must be used within an Accordion");
  }
  return ctx;
};

export const Accordion: React.FC<{
  children: React.ReactNode;
  initialExpanded?: string[];
  allowMultiple?: boolean;
}> = ({ children, initialExpanded = [], allowMultiple = true }) => {
  const [expandedSections, setExpandedSections] =
    useState<string[]>(initialExpanded);

  const toggleAccordion = (key: string) => {
    setExpandedSections((prev) => {
      if (allowMultiple) {
        return prev.includes(key)
          ? prev.filter((k) => k !== key)
          : [...prev, key];
      } else {
        return prev.includes(key) ? [] : [key];
      }
    });
  };

  return (
    <AccordionContext.Provider value={{ expandedSections, toggleAccordion }}>
      <div className="w-full">{children}</div>
    </AccordionContext.Provider>
  );
};

export const AccordionItem: React.FC<{
  itemKey: string;
  label: React.ReactNode;
  children: React.ReactNode;
  extraActions?: React.ReactNode;
  onToggle?: (isOpen: boolean) => void;
}> = ({ itemKey, label, children, extraActions, onToggle }) => {
  const { expandedSections, toggleAccordion } = useAccordionContext();
  const isOpen = expandedSections.includes(itemKey);

  useEffect(() => {
    onToggle?.(isOpen);
  }, [isOpen]);
  return (
    <div className="border-b">
      <div
        className="flex justify-between items-center py-2 cursor-pointer"
        onClick={() => toggleAccordion(itemKey)}
      >
        <span className={isOpen ? "text-primary" : ""}>{label}</span>

        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {extraActions && isOpen && <div className="mr-2">{extraActions}</div>}
          <span
            onClick={(e) => {
              e.stopPropagation();
              toggleAccordion(itemKey);
            }}
            className={`h-8 w-8 rounded-full flex justify-center items-center ${
              isOpen
                ? "border border-[#BED5FF] bg-[#F0F4FB] text-primary"
                : "bg-[#F7F8F7] text-[#5F6368]"
            }`}
          >
            {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </span>
        </div>
      </div>

      <div
        className={`transition-all duration-300 overflow-hidden ${
          isOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {isOpen && (
          <div className={`border-t ${isOpen && "border-[#BED5FF]"}`}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
