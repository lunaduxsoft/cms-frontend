import React from "react";
import { X } from "lucide-react";

interface SideOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  width?: string;
  children: React.ReactNode;
}

const SideOverlay: React.FC<SideOverlayProps> = ({
  isOpen,
  onClose,
  width = "24.5%",
  children,
}) => {
  return (
    <div
      className={`
        absolute top-0 right-0 h-full bg-white
        transition-transform duration-300 ease-in-out z-40
        ${isOpen ? "translate-x-0" : "translate-x-full"}
      `}
      style={{ width }}
    >
      <div className="flex justify-between items-center border-b p-6 py-2.5  bg-primary/10 shrink-0">
        <h2 id="sheet-modal-title" className="text-lg">
          Overview
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="bg-white text-gray-500 hover:text-gray-800 p-1 rounded-full hover:bg-black/10 cursor-pointer"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>
      <div className="overflow-y-auto h-[calc(100%-60px)] p-4">{children}</div>
    </div>
  );
};

export default SideOverlay;
