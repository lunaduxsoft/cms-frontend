import { RxTokens } from "react-icons/rx";
import { RiNewsLine } from "react-icons/ri";
import { TabInfo } from "@/data/interfaces/shared.interface";

export const tabs: Record<string, TabInfo> = {
  "Submission Rules": { icon: <RxTokens />, label: "Submission Rules" },
  "Update Rules": { icon: <RiNewsLine />, label: "Update Rules" },
};
