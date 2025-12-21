import { usePermissions } from "../context/PermissionContext";

interface CanProps {
  children: React.ReactNode;
  perform: string;
}

const Can: React.FC<CanProps> = ({ children, perform }) => {
  const { hasPermission } = usePermissions();

  if (hasPermission(perform)) {
    return <>{children}</>;
  }

  return null;
};

export default Can;
