import React, { useEffect } from "react";
import { Plus, PencilLine, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { PopoverClose } from "@radix-ui/react-popover";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";

const NotePopover = ({
  initialNote,
  onSave,
}: {
  initialNote: string;
  onSave: (note: string) => void;
}) => {
  const [note, setNote] = React.useState(initialNote);
  const [isOpen, setIsOpen] = React.useState(false);

  useEffect(() => {
    setNote(initialNote);
  }, [initialNote]);

  const handleSaveClick = () => {
    onSave(note);
    setIsOpen(false);
  };

  const displayNote = initialNote ? initialNote.substring(0, 4) : "";
  const hasNote = !!initialNote;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="link" size="sm" className="shrink-0 h-9 px-2">
          {hasNote ? (
            <>
              <PencilLine className="h-4 w-4 mr-1" />
              <SmallText variant="primary">{displayNote}</SmallText>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <SmallText variant="primary">Note</SmallText>
            </>
          )}
          <span className="sr-only">{hasNote ? "Edit Note" : "Add Note"}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="flex items-start justify-between">
            <div>
              <Paragraph fontWeight="medium">
                {hasNote ? "Edit Note" : "Add Note"}
              </Paragraph>
              <SmallText variant="muted">
                {hasNote
                  ? "Modify the note for this approval level."
                  : "Add a note for this approval level."}
              </SmallText>
            </div>
            <PopoverClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 -mt-1 -mr-1"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </PopoverClose>
          </div>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Type your note..."
          />
          <Button onClick={handleSaveClick}>Save</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotePopover;
