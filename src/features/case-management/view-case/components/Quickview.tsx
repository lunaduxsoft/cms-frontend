import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { ChevronUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import {
  ExtraSmallText,
  Paragraph,
  SmallText,
} from "@/components/ui/custom/typography";

interface QuickviewDropdownProps {
  caseData: any | null;
  loading: boolean;
}

interface HierarchyItem {
  level_hierarchy: { name: string };
  entity: { name: string };
}

interface DetailItemProps {
  label: string;
  children: React.ReactNode;
}

const DetailItem: React.FC<DetailItemProps> = ({ label, children }) => (
  <div>
    <ExtraSmallText variant="muted">{label}</ExtraSmallText>
    <SmallText className="block truncate">{children || "-"}</SmallText>
  </div>
);

const QuickviewDropdown: React.FC<QuickviewDropdownProps> = ({
  caseData,
  loading,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState("0px");

  useEffect(() => {
    if (isOpen && contentRef.current) {
      setContentHeight(`${contentRef.current.scrollHeight}px`);
    } else {
      setContentHeight("0px");
    }
  }, [isOpen, caseData, loading]);

  const toggleDropdown = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const memoizedDetails = useMemo(() => {
    if (!caseData) return null;
    const assignedUserName = [
      caseData.assigned_user?.first_name,
      caseData.assigned_user?.middle_name,
      caseData.assigned_user?.last_name,
    ]
      .filter(Boolean)
      .join(" ");

    return [
      { label: "Case ID", value: caseData?.case_id },
      {
        label: "Created By",
        value: `${caseData?.created?.first_name ?? ""} ${
          caseData?.created?.middle_name ?? ""
        } ${caseData?.created?.last_name ?? ""}`
          .replace(/\s+/g, " ")
          .trim(),
      },
      {
        label: "Created On",
        value: formatDateTimeToLocal(caseData?.created_at),
      },
      {
        label: "Updated On",
        value: formatDateTimeToLocal(caseData?.updated_at),
      },
      { label: "Assigned Department", value: caseData?.group?.name },
      { label: "Assigned User", value: assignedUserName },
      { label: "Product", value: caseData?.product_type?.name },
    ];
  }, [caseData]);

  const headerClasses = `flex items-center justify-between px-4 py-[3.2%] cursor-pointer select-none transition-colors ${
    isOpen ? "border-b text-primary border-primary" : ""
  }`;

  const iconClasses = `h-8 w-8 rounded-full flex justify-center items-center transition-all ${
    isOpen
      ? "border border-[#BED5FF] bg-[#F0F4FB] text-primary"
      : "bg-[#F7F8F7] text-[#5F6368]"
  }`;

  return (
    <div className="relative">
      <div
        className={headerClasses}
        onClick={toggleDropdown}
        role="button"
        aria-expanded={isOpen}
      >
        <Paragraph>Quick View</Paragraph>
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
          {loading ? (
            <div className="grid grid-cols-2 gap-4 p-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="space-y-1">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          ) : caseData && memoizedDetails ? (
            <>
              <div className="grid grid-cols-2 gap-4 p-4">
                {memoizedDetails.map((item) => (
                  <DetailItem key={item.label} label={item.label}>
                    {item.value}
                  </DetailItem>
                ))}
              </div>
              {caseData.entity_hierarchy_mapping?.length > 0 && (
                <div className="space-y-3 border-t p-4 pb-6">
                  <Paragraph>Entity Details</Paragraph>
                  <div className="grid grid-cols-2 gap-4">
                    {caseData.entity_hierarchy_mapping.map(
                      (item: HierarchyItem, index: number) => (
                        <DetailItem
                          key={index}
                          label={item.level_hierarchy.name}
                        >
                          {item.entity.name}
                        </DetailItem>
                      )
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <SmallText>No data available.</SmallText>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickviewDropdown;
