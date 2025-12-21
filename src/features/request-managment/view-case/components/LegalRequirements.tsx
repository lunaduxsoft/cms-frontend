import { Paragraph } from "@/components/ui/custom/typography";
import React from "react";
import { FaCheckCircle } from "react-icons/fa";
import { FaGavel } from "react-icons/fa6";

const legalRequirementsList = [
  "Net Quantity shown with correct units (mL, L, g, kg, etc.)",
  "MRP is displayed with “inclusive of all taxes”",
  "Date of manufacture/packaging mentioned",
  "Manufacturer/importer/packer address provided",
  "Consumer care details available",
  "Font size matches LM rules (auto logic: depending on Principal Display Panel size)",
];

const LegalRequirements: React.FC = () => {
  return (
    <div>
      <div className="border-y p-4 px-8 flex gap-4 items-center">
        <FaGavel className="rotate-[-110deg]" />
        <Paragraph fontWeight="medium">Legal Requirements</Paragraph>
      </div>
      <div className="p-4 space-y-3 px-8 bg-gray-50">
        {legalRequirementsList.map((requirement, index) => (
          <div key={index} className="flex items-start gap-3">
            <FaCheckCircle className="text-green-500 mt-1 flex-shrink-0" />{" "}
            {/* Green check  */}
            <Paragraph className="text-sm text-gray-700 leading-relaxed">
              {requirement}
            </Paragraph>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LegalRequirements;
