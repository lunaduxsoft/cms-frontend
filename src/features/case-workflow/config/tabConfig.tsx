import { RxTokens } from "react-icons/rx";
import { RiNewsLine } from "react-icons/ri";
import { MdOutlineMoreTime } from "react-icons/md";
import { TabInfo } from "@/data/interfaces/shared.interface";

export const tabs: Record<string, TabInfo> = {
  "Creation Rules": { icon: <RxTokens />, label: "Creation Rules" },
  "Update Rules": { icon: <RiNewsLine />, label: "Update Rules" },
  "Time Trigger Rules": {
    icon: <MdOutlineMoreTime />,
    label: "Time Trigger Rules",
  },
};
