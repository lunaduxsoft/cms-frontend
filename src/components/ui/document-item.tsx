import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import DownloadButton from "@/components/ui/custom/download-button";
import DeleteButton from "@/components/ui/custom/delete-button";
import { getDocumentDisplayFileName } from "@/utils/shared.utils";

interface DocumentItemProps {
  file: {
    id: string;
    filename: string;
    key?: string;
    mimetype?: string;
  };
  truncateLength?: number;
  fullSizeView?: boolean;
  canDelete?: boolean;
  showActions?: boolean;
  onDownload?: (file: any) => void;
  onDelete?: (file: any) => void;
  className?: string;
}

export const DocumentItem: React.FC<DocumentItemProps> = ({
  file,
  truncateLength = 32,
  fullSizeView = false,
  canDelete = true,
  showActions = true,
  onDownload,
  onDelete,
  className,
}) => {
  const displayedName = getDocumentDisplayFileName(
    file.filename,
    fullSizeView ? truncateLength * 1.5 : truncateLength
  );

  const isLongFilename = file.filename.length > truncateLength;

  return (
    <div
      className={cn(
        "flex items-center justify-between p-2 gap-4 border rounded-md bg-gray-50 text-muted-foreground transition",
        className
      )}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {isLongFilename ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <ExtraSmallText className="truncate cursor-default">
                {displayedName}
              </ExtraSmallText>
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-xs break-words">{file.filename}</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <ExtraSmallText className="truncate">{displayedName}</ExtraSmallText>
        )}
      </div>

      {showActions && (
        <div className="flex items-center gap-2 flex-shrink-0">
          {onDownload && (
            <DownloadButton size="xs" onClick={() => onDownload(file)} />
          )}

          {onDelete && (
            <DeleteButton
              size="xs"
              onClick={() => onDelete(file)}
              disabled={!canDelete}
            />
          )}
        </div>
      )}
    </div>
  );
};
