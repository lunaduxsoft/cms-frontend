import React from "react";
import { ArrowRight } from "lucide-react";
import { Label } from "../../../../components/ui/label";
import {
  Accordion,
  AccordionItem,
} from "@/components/ui/custom/custom-accordion";
import { formatDate } from "@/utils/shared.utils";
import { cn } from "@/lib/utils";

interface SectionFieldPair {
  [key: string]: string | number | boolean | null;
}

export interface SectionData {
  title: string;
  fields: SectionFieldPair[];
}

interface DataDisplayAccordionProps {
  sectionsData: SectionData[];
}

const DynamicFieldDataDisplay: React.FC<DataDisplayAccordionProps> = ({
  sectionsData,
}) => {
  const getDisplayValue = (value: any) => {
    if (value === null || value === undefined || value === "") {
      return "-";
    }
    const isoDateRegex =
      /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{3}Z)?)?)?$/;
    if (typeof value === "string" && isoDateRegex.test(value)) {
      return formatDate(new Date(value));
    }
    return String(value);
  };

  const renderFieldDisplay = (
    fieldPair: SectionFieldPair,
    sectionTitle: string,
    fieldIndex: number
  ) => {
    const {
      label: fieldLabel,
      value: fieldValue,
      highlight,
    } = fieldPair as any;
    const uniqueKeySuffix = fieldLabel
      .substring(0, 20)
      .replace(/[^a-zA-Z0-9]/g, "_");
    const fieldKey = `field-${sectionTitle}-${fieldIndex}-${uniqueKeySuffix}`;
    return (
      <div
        key={fieldKey}
        className={cn(
          "w-full border-b  last:border-none transition-all",
          highlight && "border-[#BED5FF]"
        )}
      >
        <Label
          htmlFor={fieldKey}
          className={cn(
            "flex items-center gap-2 mb-1",
            highlight ? "text-primary" : "text-gray-500"
          )}
        >
          <ArrowRight
            size={16}
            className={cn(highlight ? "text-primary" : "text-slate-500")}
          />
          {fieldLabel}
        </Label>

        <p className="pl-6 pb-1.5 text-sm text-black">
          {getDisplayValue(fieldValue)}
        </p>
      </div>
    );
  };

  if (!sectionsData || sectionsData.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        No data available to display.
      </div>
    );
  }

  if (sectionsData.length === 1) {
    const onlySection = sectionsData[0];
    return (
      <div className="space-y-2 overflow-y-auto h-full p-3 pb-[10px]">
        <div className="grid grid-cols-1 gap-y-2">
          {onlySection.fields.map((pair, i) =>
            renderFieldDisplay(pair, onlySection.title, i)
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1 overflow-y-auto h-full p-4 pb-[60px]">
      <Accordion
        initialExpanded={sectionsData.length > 0 ? [sectionsData[0].title] : []}
      >
        {sectionsData.map((section, idx) => (
          <AccordionItem
            key={section.title + idx}
            itemKey={section.title}
            label={section.title}
          >
            <div className="grid grid-cols-1 gap-y-2 pt-3">
              {section.fields.map((pair, i) =>
                renderFieldDisplay(pair, section.title, i)
              )}
            </div>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default DynamicFieldDataDisplay;
