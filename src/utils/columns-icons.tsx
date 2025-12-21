import {
  User,
  FileText,
  Shield,
  Package,
  ShieldAlert,
  ShieldCheck,
  Building,
  Map,
  Briefcase,
  UserCheck,
  UserCog,
  CalendarPlus,
  CalendarClock,
  UserRoundPlus,
} from "lucide-react";
import { MdOutlineOfflineBolt } from "react-icons/md";
import { FiUserCheck } from "react-icons/fi";
import { GoStack } from "react-icons/go";
import { TbCubeSend, TbFlagCheck } from "react-icons/tb";
import { JSX } from "react";
import { BsBarChartLine } from "react-icons/bs";

const baseClass = "h-4 w-4 inline-block mr-2";
const grayIconClass = "mr-2 h-4 w-4 text-gray-500";

const columnIcons: Record<string, JSX.Element> = {
  name: <User className={baseClass} />,
  description: <FileText className={baseClass} />,
  role: <Shield className={baseClass} />,
  actions: <MdOutlineOfflineBolt className={baseClass} />,
  product: <Package className={grayIconClass} />,
  fraud_type: <ShieldAlert className={grayIconClass} />,
  subType: <ShieldCheck className={grayIconClass} />,
  branchName: <Building className={grayIconClass} />,
  zone: <Map className={grayIconClass} />,
  department: <Briefcase className={grayIconClass} />,
  assigned_to: <UserCheck className={grayIconClass} />,
  created_by: <UserRoundPlus className={grayIconClass} />,
  updated_by: <UserCog className={grayIconClass} />,
  created_at: <CalendarPlus className={grayIconClass} />,
  updated_at: <CalendarClock className={grayIconClass} />,
  current_approver: <FiUserCheck className={grayIconClass} />,
  submitted_by: <GoStack className={grayIconClass} />,
  status: <TbFlagCheck className={grayIconClass} />,
  request_id: <BsBarChartLine className={`${grayIconClass} rotate-90`} />,
  request_type: <TbCubeSend className={grayIconClass} />,
};

export default columnIcons;
