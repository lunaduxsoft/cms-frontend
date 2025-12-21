import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Phone,
  User as UserIcon,
  Calendar,
  Briefcase,
} from "lucide-react";
import { MdOutlineGroupWork, MdOutlinePsychology } from "react-icons/md";
import { User } from "@/store/auth/authSlice";

interface MainViewProps {
  user: User;
  onOpenSheet: (view: "updateProfile" | "changePassword") => void;
}

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | undefined | null;
}) => (
  <div className="flex items-start space-x-2">
    <div className="mt-1 text-muted-foreground">{icon}</div>
    <div className="flex-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm">{value || "Not Available"}</p>
    </div>
  </div>
);

const MainView: React.FC<MainViewProps> = ({ user, onOpenSheet }) => {
  const userInitials = `${user?.first_name?.[0] || ""}${
    user?.last_name?.[0] || ""
  }`.toUpperCase();
  const userFullName = `${user?.first_name || ""} ${
    user?.last_name || ""
  }`.trim();
  const validGroups =
    user?.groups?.filter((g) => g.name && g.name.trim() !== "") || [];
  const validRoles =
    user?.roles?.filter((r) => r.name && r.name.trim() !== "") || [];
  const manager = user?.reporting_manager;
  const managerFullName = manager
    ? [manager.first_name, manager.middle_name, manager.last_name]
        .filter(Boolean)
        .join(" ")
    : null;

  return (
    <>
      <div className="flex items-center space-x-4">
        <Avatar className="h-20 w-20">
          <AvatarImage alt={userFullName} />
          <AvatarFallback className="text-2xl bg-muted/20 border border-muted/30">
            {userInitials}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-2">
          <div>
            <h2 className="text-lg">{userFullName}</h2>
            <p className="text-sm text-muted-foreground mt-[-5px]">
              {user.email_id}
            </p>
          </div>
          <div className="space-x-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onClick={() => onOpenSheet("changePassword")}
            >
              Change Password
            </Button>
          </div>
        </div>
      </div>
      <div className="border-t mt-5 pt-5 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-6">
        <InfoRow
          icon={<UserIcon size={12} />}
          label="Employee ID"
          value={user.employee_id}
        />
        <InfoRow
          icon={<Briefcase size={12} />}
          label="Designation"
          value={user.designation}
        />
        <InfoRow
          icon={<Mail size={12} />}
          label="Email Address"
          value={user.email_id}
        />
        <InfoRow
          icon={<Phone size={12} />}
          label="Mobile Number"
          value={user.mobile_number}
        />
        <InfoRow
          icon={<Calendar size={12} />}
          label="Member Since"
          value={
            user.created_at
              ? new Date(user.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : null
          }
        />
        <InfoRow
          icon={<UserIcon size={12} />}
          label="Reporting Manager"
          value={managerFullName}
        />
      </div>
      {validRoles.length > 0 && (
        <div className="space-y-3 pt-4 border-t mt-4">
          <h6 className="text-xs text-muted-foreground flex items-center">
            <MdOutlinePsychology size={14} className="mr-1" /> Roles
          </h6>
          <div className="flex flex-wrap gap-2">
            {validRoles.map((role) => (
              <Badge key={role.id} variant="outline">
                {role.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
      {validGroups.length > 0 && (
        <div className="space-y-3 pt-4 border-t mt-4">
          <h3 className="text-xs text-muted-foreground flex items-center">
            <MdOutlineGroupWork size={14} className="mr-1" /> Groups
          </h3>
          <div className="flex flex-wrap gap-2">
            {validGroups.map((group) => (
              <Badge key={group.id} variant="outline">
                {group.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default MainView;
