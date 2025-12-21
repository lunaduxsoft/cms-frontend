import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiMinimize2 } from "react-icons/fi";

interface CaseHeaderProps {
  isFullScreen?: boolean;
  caseReferenceId: string;
  onCancel?: () => void;
}

const CaseHeader: React.FC<CaseHeaderProps> = ({
  isFullScreen = false,
  caseReferenceId,
  onCancel,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleCloseClick = () => {
    if (isFullScreen && onCancel) {
      onCancel();
      return;
    }
    const params = new URLSearchParams(location.search);
    const origin = params.get("origin") || "AllActive";
    navigate(`/cases?type=${encodeURIComponent(origin)}`);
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
          {isFullScreen ? <FiMinimize2 /> : <X size={18} />}
        </Button>
        <p className="block text-base border-l pl-4 text-primary">
          {caseReferenceId || "-"}
        </p>
      </div>
    </div>
  );
};

export default CaseHeader;
