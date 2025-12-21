import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ContentDisplayModalProps } from "@/data/interfaces/case/case-view.interface";
import { H4 } from "@/components/ui/custom/typography";
import CancelButton from "@/components/ui/custom/cancel-button";

const ContentDisplayModal: React.FC<ContentDisplayModalProps> = ({
  isOpen,
  onClose,
  title,
  content,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90%] flex flex-col">
        <DialogHeader className="flex flex-row items-center justify-between border-b pb-4">
          <DialogTitle asChild>
            <H4>{title}</H4>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-4 text-gray-700 leading-relaxed custom-scrollbar break-words whitespace-pre-wrap">
          {content}
        </div>

        <DialogFooter className="border-t py-2">
          <CancelButton onClick={onClose} variant="outline">
            Close
          </CancelButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ContentDisplayModal;
