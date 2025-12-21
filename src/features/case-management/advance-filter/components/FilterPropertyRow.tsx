import React from "react";
import { SmallText } from "@/components/ui/custom/typography";

type Props = {
  property: { name: string; key: string; type?: string; levelId?: string };
  onClick?: () => void;
};

const FilterPropertyRow: React.FC<Props> = ({ property, onClick }) => {
  return (
    <div
      className="hover:text-primary pb-4 mt-2 cursor-pointer"
      onClick={onClick}
    >
      <SmallText className="hover:text-primary">{property.name}</SmallText>
    </div>
  );
};

export default React.memo(FilterPropertyRow);
