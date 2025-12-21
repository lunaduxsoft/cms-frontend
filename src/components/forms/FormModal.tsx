import React, { ReactNode } from "react";
import { Card, CardContent } from "../ui/card";
import { X } from "lucide-react";
import { Button } from "../ui/button";
import SubmitButton from "../ui/custom/submit-button";
import CancelButton from "../ui/custom/cancel-button";
import SheetModal from "../ui/custom/sheet-modal";
import { Paragraph } from "../ui/custom/typography";

interface Props {
  onClose: () => void;
  title: string;
  children: ReactNode;
  onSave?: () => void;
  updateMode?: boolean;
  sheetModal?: boolean;
  viewMode?: boolean;
  isSubmitting?: boolean;
  canWrite?: boolean;
}

const FormModal: React.FC<Props> = ({
  onClose,
  title,
  children,
  onSave,
  sheetModal,
  viewMode,
  isSubmitting,
  canWrite = true,
}) => {
  return (
    <div>
      {!sheetModal && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
          <Card className="relative w-[98%] h-[98%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden">
            <div className="p-4 py-[10px] flex justify-between items-center shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="text-slate-600"
                onClick={onClose}
              >
                <X size={18} />
              </Button>
            </div>
            <div className="flex justify-between items-center border-t border-b px-6 py-2">
              <Paragraph fontWeight="medium">{title}</Paragraph>
              <div className="flex justify-end gap-2">
                <CancelButton onClick={onClose}>Cancel</CancelButton>
                {!viewMode && (
                  <SubmitButton
                    onClick={onSave}
                    disabled={!canWrite || isSubmitting}
                  >
                    {isSubmitting ? "Please Wait..." : "Save"}
                  </SubmitButton>
                )}
              </div>
            </div>
            <CardContent className="mt-4 overflow-y-auto max-h-[calc(98vh-150px)]">
              <div
                className={`lg:max-w-[85%] py-6 px-4 md:px-6 lg:px-8 mx-auto`}
              >
                {children}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      {sheetModal && (
        <SheetModal
          isOpen={sheetModal}
          title={title}
          onClose={onClose}
          onSave={onSave ? onSave : undefined}
          saveText="Submit"
          hideFooter={!onSave}
        >
          <div className="p-4 overflow-y-auto h-[calc(100vh-20vh)]">
            {children}
          </div>
        </SheetModal>
      )}
    </div>
  );
};

export default FormModal;
