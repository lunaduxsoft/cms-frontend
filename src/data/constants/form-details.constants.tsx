import { LuTextCursorInput } from "react-icons/lu";
import { GoPackageDependencies } from "react-icons/go";
import { FaRegCopy } from "react-icons/fa";
import { FormDetailsRightTabItem } from "@/data/interfaces/shared.interface";
import { BadgeCheck } from "lucide-react";

export const MAIN_FORM_DETAILS_RIGHT_TABS: FormDetailsRightTabItem[] = [
  {
    key: "fields",
    label: "Fields",
    icon: <LuTextCursorInput className="h-4 w-4" />,
  },
  {
    key: "dependencies",
    label: "Dependency",
    icon: <GoPackageDependencies className="h-4 w-4" />,
  },
  {
    key: "copydown",
    label: "Copydown",
    icon: <FaRegCopy className="h-4 w-4" />,
  },
  {
    key: "copydown",
    label: "Copydown",
    icon: <FaRegCopy className="h-4 w-4" />,
  },
  {
    key: "submissionValidation",
    label: "Submission Validation",
    icon: <BadgeCheck className="h-4 w-4" />,
  },
];

export const SUB_FORM_DETAILS_RIGHT_TABS: FormDetailsRightTabItem[] = [
  {
    key: "fields",
    label: "Fields",
    icon: <LuTextCursorInput className="h-4 w-4" />,
  },
];
