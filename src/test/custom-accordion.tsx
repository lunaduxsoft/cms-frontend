import React, {
  useState,
  createContext,
  useContext,
  useEffect,
  useRef,
} from "react";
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

  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    if (isOpen) {
      setHeight(el.scrollHeight);
    } else {
      setHeight(0);
    }
  }, [isOpen, children]);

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
        ref={contentRef}
        style={{ maxHeight: height }}
        className="transition-all duration-300 overflow-hidden"
        id={`${itemKey}-content`}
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
