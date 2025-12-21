import React, { useRef, useState } from "react";
import { X } from "lucide-react";
import { Badge } from "../badge";

const isValidEmail = (email: string): boolean =>
  /^[^\s@,]+@[^\s@]+\.[^\s@,]+$/.test(email.trim());

interface EmailBadgeInputProps {
  value: string[];
  onChange: (emails: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const EmailBadgeInput = ({
  value,
  onChange,
  placeholder,
  disabled,
}: EmailBadgeInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const tryAddEmailsFromInput = (val: string): boolean => {
    const parts = val
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    if (!parts.length) {
      setError(null);
      return true;
    }

    if (parts.length === 1 && !isValidEmail(parts[0])) {
      setError("Please enter a valid email address.");
      return false;
    }

    const validNew = parts.filter((e) => isValidEmail(e) && !value.includes(e));
    if (validNew.length) {
      onChange([...value, ...validNew]);
      setError(null);
    } else if (parts.length === 1) {
      const [firstAttemptedEmail] = parts;
      if (value.includes(firstAttemptedEmail)) {
        setError("This email has already been added.");
      } else {
        setError("Please enter a valid email address.");
      }
      return false;
    }
    return true;
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === "Tab") {
      e.preventDefault();

      const inputIsValid = tryAddEmailsFromInput(inputValue);
      if (inputIsValid) {
        setInputValue("");
      }
    } else if (e.key === "Backspace" && inputValue === "" && value.length > 0) {
      onChange(value.slice(0, -1));
      setError(null);
    }
  };

  const handleInputBlur = () => {
    const inputIsValid = tryAddEmailsFromInput(inputValue);
    if (inputIsValid) {
      setInputValue("");
    }
  };

  const handleRemove = (i: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([...value.slice(0, i), ...value.slice(i + 1)]);
    setError(null);
  };

  return (
    <>
      <div
        className={`flex flex-wrap items-center border rounded-md min-h-10 px-2 py-1 gap-1 focus-within:ring-2 ring-primary bg-white`}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((email, i) => (
          <Badge key={email} variant="outline">
            {email}
            <button
              type="button"
              onClick={handleRemove(i)}
              tabIndex={-1}
              className="text-primary hover:text-red-600 ml-1"
              aria-label="Remove email"
              disabled={disabled}
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        ))}
        <input
          ref={inputRef}
          type="text"
          className="flex-1 px-2 py-1 outline-none border-none bg-transparent text-sm"
          placeholder={placeholder}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setError(null);
          }}
          onKeyDown={handleInputKeyDown}
          onBlur={handleInputBlur}
          disabled={disabled}
          data-testid="email-input"
          aria-label="Add email"
          autoComplete="off"
        />
      </div>
      {error && (
        <div
          className="text-xs text-red-600 mt-1 ml-1"
          data-testid="email-error"
        >
          {error}
        </div>
      )}
    </>
  );
};
