import {
  MdLabelOutline,
  MdLowPriority,
  MdBrightnessLow,
  MdMap,
  MdOutlineStickyNote2,
  MdCheckCircleOutline,
} from "react-icons/md";
import { TbFlagCheck, TbUserBolt } from "react-icons/tb";
import { FaMapLocationDot, FaWpforms } from "react-icons/fa6";
import { BsBoundingBoxCircles } from "react-icons/bs";
import { IoCloudUploadOutline, IoMapOutline } from "react-icons/io5";
import { RiStickyNoteAddLine, RiTimeZoneLine } from "react-icons/ri";
import { FaCalendarAlt, FaGlobeAfrica, FaRegListAlt } from "react-icons/fa";
import { IconType } from "react-icons/lib";
import { FiLoader, FiUserCheck } from "react-icons/fi";
import { GoArrowLeft, GoArrowRight } from "react-icons/go";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleXIcon,
  Edit,
  Info,
  Plus,
  X,
  ZoomIn,
  ZoomOut,
  Crop,
  Type,
  PenTool,
  ArrowLeft,
  Settings,
  Download,
} from "lucide-react";
import { AiOutlineExpand } from "react-icons/ai";

export const iconMap: Record<string, IconType> = {
  MdLabelOutline,
  MdLowPriority,
  MdBrightnessLow,
  MdMap,
  TbFlagCheck,
  FaGlobeAfrica,
  FaMapLocationDot,
  BsBoundingBoxCircles,
  IoMapOutline,
  RiTimeZoneLine,
  RiStickyNoteAddLine,
  TbUserBolt,
  MdOutlineStickyNote2,
  FaWpforms,
  FaRegListAlt,
  MdCheckCircleOutline,
  FaCalendarAlt,
  Loader: FiLoader,
  Upload: IoCloudUploadOutline,
  RightArrow: GoArrowRight,
  LeftArrow: GoArrowLeft,
  Tooltip: Info,
  ChevronDown: ChevronDown,
  ChevronLeft: ChevronLeft,
  ChevronRight: ChevronRight,
  Expand: AiOutlineExpand,
  Check: Check,
  Info: Info,
  Plus: Plus,
  X: X,
  CircleX: CircleXIcon,
  Edit: Edit,
  ZoomIn,
  ZoomOut,
  Crop,
  Type,
  PenTool,
  ArrowLeft,
  Settings,
  CurrentApprover: FiUserCheck,
  Download,
};
