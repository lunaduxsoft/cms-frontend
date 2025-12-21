import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toKebab } from "@/utils/string.utils";

interface CaseHeaderProps {
  onCancel?: () => void;
}

const CaseHeader: React.FC<CaseHeaderProps> = ({ onCancel }) => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const params = new URLSearchParams(search);

  const originParam = params.get("origin");
  const origin = toKebab(originParam);

  const handleCloseClick = () => {
    if (onCancel) {
      onCancel();
      return;
    }

    if (origin) {
      navigate(`/request-management/${origin}`);
    } else {
      navigate(`/request-management/submissions`);
    }
  };

  return (
    <div className="relative">
      <div className="p-4 py-[7px] border-b flex items-center shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-600"
          onClick={handleCloseClick}
        >
          <X size={18} />
        </Button>
      </div>
    </div>
  );
};

export default CaseHeader;
