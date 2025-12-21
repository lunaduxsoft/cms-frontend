interface FormatTimestampOptions {
  showTime?: boolean;
  inputIsSeconds?: boolean;
  invalidPlaceholder?: string;
}

export function formatTimestamp(
  timestampInput: number | string | Date | null | undefined,
  {
    showTime = false,
    inputIsSeconds = false,
    invalidPlaceholder = "-",
  }: FormatTimestampOptions = {}
): string {
  if (timestampInput === null) return invalidPlaceholder;

  try {
    let date: Date;

    if (typeof timestampInput === "number") {
      date = new Date(inputIsSeconds ? timestampInput * 1000 : timestampInput);
    } else if (timestampInput instanceof Date) {
      date = new Date(timestampInput.getTime());
    } else if (timestampInput === undefined) {
      return invalidPlaceholder;
    } else {
      date = new Date(timestampInput);
    }

    if (isNaN(date.getTime())) return invalidPlaceholder;

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear());
    const baseFormat = `${day}/${month}/${year}`;

    if (!showTime) return baseFormat;

    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;

    return `${baseFormat} ${hours}:${minutes} ${ampm}`;
  } catch {
    return invalidPlaceholder;
  }
}
