import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronUp } from "lucide-react";
import {
  ExtraSmallText,
  Paragraph,
  SmallText,
} from "@/components/ui/custom/typography";
import { formatDateTimeToLocal } from "@/utils/shared.utils";

interface DetailItemProps {
  label: string;
  value?: string;
}

const DetailItem: React.FC<DetailItemProps> = ({ label, value }) => (
  <div>
    <ExtraSmallText variant="muted">{label}</ExtraSmallText>
    <SmallText className="block truncate">{value || "-"}</SmallText>
  </div>
);

interface QuickviewProps {
  requestData: any;
}

const Quickview: React.FC<QuickviewProps> = ({ requestData }) => {
  const [isOpen, setIsOpen] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState("0px");

  const toggleDropdown = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    if (isOpen && contentRef.current) {
      setContentHeight(`${contentRef.current.scrollHeight}px`);
    } else {
      setContentHeight("0px");
    }
  }, [isOpen]);

  const headerClasses = `flex items-center justify-between px-8 py-2 border-b cursor-pointer select-none transition-colors ${
    isOpen ? "text-primary border-primary" : ""
  }`;

  const iconClasses = `h-8 w-8 rounded-full flex justify-center items-center transition-all ${
    isOpen
      ? "border border-[#BED5FF] bg-[#F0F4FB] text-primary"
      : "bg-[#F7F8F7] text-[#5F6368]"
  }`;

  const details = [
    { label: "Request ID", value: requestData?.request_id },
    {
      label: "Created By",
      value: `${requestData?.created?.first_name || ""} ${
        requestData?.created?.middle_name || ""
      } ${requestData?.created?.last_name || ""}`.trim(),
    },
    {
      label: "Created On",
      value: requestData?.created_at
        ? formatDateTimeToLocal(requestData.created_at)
        : "-",
    },
    {
      label: "Updated On",
      value: requestData?.updated_at
        ? formatDateTimeToLocal(requestData.updated_at)
        : "-",
    },
    { label: "Request Type", value: requestData?.form_type?.name },
  ];

  return (
    <div className="relative">
      <div
        className={headerClasses}
        onClick={toggleDropdown}
        role="button"
        aria-expanded={isOpen}
      >
        <Paragraph className="uppercase">QuickView</Paragraph>
        <span className={iconClasses}>
          <ChevronUp
            size={20}
            className={`transition-transform duration-300 ${
              !isOpen ? "rotate-180" : ""
            }`}
          />
        </span>
      </div>

      <div
        style={{
          maxHeight: contentHeight,
          overflow: "hidden",
          transition: "max-height 0.3s ease-in-out, opacity 0.3s ease-in-out",
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
        }}
        className="absolute w-full shadow-lg z-20"
      >
        <div ref={contentRef} className="bg-[#F6F8FC]">
          <div className="grid grid-cols-2 gap-4 p-4">
            {details.map((item) => (
              <DetailItem
                key={item.label}
                label={item.label}
                value={item.value}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quickview;
