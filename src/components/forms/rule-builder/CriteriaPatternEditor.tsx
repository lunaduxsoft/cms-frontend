import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CriteriaPatternEditorProps {
  pattern: string;
  ruleCount: number;
  onChange: (newPattern: string) => void;
  disabled?: boolean;
}

const CriteriaPatternEditor: React.FC<CriteriaPatternEditorProps> = ({
  pattern,
  ruleCount,
  onChange,
  disabled,
}) => {
  const [editingCriteria, setEditingCriteria] = useState(false);
  const [internalPattern, setInternalPattern] = useState(pattern);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setInternalPattern(pattern);
  }, [pattern]);

  useEffect(() => {
    setEditingCriteria(false);
  }, [ruleCount]);

  const validatePattern = (input: string): boolean => {
    if (!input.trim()) return true;

    const regex = /^[0-9\s()AND|OR|WHEN]+$/i;

    if (!regex.test(input)) {
      setValidationError(
        "Only numbers, AND, OR, WHEN, and parentheses ( ) are allowed"
      );
      return false;
    }

    let count = 0;
    for (const char of input) {
      if (char === "(") count++;
      if (char === ")") count--;
      if (count < 0) {
        setValidationError("Unbalanced parentheses");
        return false;
      }
    }

    if (count !== 0) {
      setValidationError("Unbalanced parentheses");
      return false;
    }

    const numbers = input.match(/\d+/g);
    if (numbers) {
      for (const num of numbers) {
        const n = parseInt(num, 10);
        if (n <= 0 || n > ruleCount) {
          setValidationError(`Rule numbers must be between 1 and ${ruleCount}`);
          return false;
        }
      }
    }

    const tokens = input.trim().split(/\s+/);
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i].toUpperCase();
      if (token === "AND" || token === "OR" || token === "WHEN") {
        if (i === 0 || i === tokens.length - 1) {
          setValidationError(`${token} cannot be at the beginning or end`);
          return false;
        }
      }
    }

    setValidationError(null);
    return true;
  };

  const handleCriteriaPatternChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newValue = event.target.value;
    setInternalPattern(newValue);
    validatePattern(newValue);
  };

  const formatPattern = (input: string): string => {
    const formatted = input
      .replace(/\band\b/gi, "AND")
      .replace(/\bor\b/gi, "OR")
      .replace(/\bwhen\b/gi, "WHEN");

    return formatted;
  };

  const saveCriteriaPattern = () => {
    const formattedPattern = formatPattern(internalPattern);

    if (validatePattern(formattedPattern)) {
      onChange(formattedPattern);
      setEditingCriteria(false);
    }
  };

  const cancelEdit = () => {
    setInternalPattern(pattern);
    setValidationError(null);
    setEditingCriteria(false);
  };

  return (
    <div className={`space-y-2 ${disabled ? "mt-4" : ""}`}>
      <div
        id="criteria-pattern-display"
        className="flex items-center gap-3 sm:gap-5 p-3 border rounded-md bg-gray-50 flex-wrap"
      >
        <Label
          htmlFor="criteria-pattern-input"
          className="flex-shrink-0 font-medium"
        >
          Criteria Pattern:
        </Label>
        {editingCriteria ? (
          <>
            <Input
              id="criteria-pattern-input"
              value={internalPattern}
              onChange={handleCriteriaPatternChange}
              className="flex-grow min-w-[150px] h-8 font-mono text-sm focus:border-b-2 focus:outline-none basis-[150px] sm:basis-[200px]"
              placeholder={`e.g., ${Array.from(
                { length: Math.min(ruleCount, 3) },
                (_, i) => i + 1
              ).join(" AND ")}...`}
              disabled={disabled}
            />
            {validationError && (
              <Alert className="py-1 w-full">
                <AlertDescription className="text-xs">
                  {validationError}
                </AlertDescription>
              </Alert>
            )}
            <div className="flex gap-2 flex-shrink-0">
              <Button
                onClick={saveCriteriaPattern}
                size="sm"
                className="h-8 text-xs px-3"
                disabled={!!validationError}
              >
                Apply
              </Button>
              <Button
                onClick={cancelEdit}
                size="sm"
                variant="outline"
                className="h-8 text-xs px-3"
              >
                Cancel
              </Button>
            </div>
          </>
        ) : (
          <>
            <span className="text-sm font-mono mx-1 sm:mx-2 flex-grow basis-[150px] sm:basis-[200px] overflow-x-auto whitespace-nowrap">
              ({pattern || "N/A"})
            </span>
            <Button
              variant="link"
              onClick={() => setEditingCriteria(true)}
              className="p-0 h-auto text-sm flex-shrink-0"
              disabled={ruleCount === 0 || disabled}
            >
              Change Criteria
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default CriteriaPatternEditor;
