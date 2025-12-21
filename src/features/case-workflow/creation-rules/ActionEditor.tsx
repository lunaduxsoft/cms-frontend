import { MdOutlineOfflineBolt } from "react-icons/md";
import {
  WorkflowAction,
  EmailAction,
  NotificationAction,
} from "@/data/interfaces/workflow.interface";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { H4, Paragraph } from "@/components/ui/custom/typography";
import DeleteButton from "@/components/ui/custom/delete-button";
import MultiSelectNew from "@/components/ui/MultiSelectNew";
import RichTextEditor from "@/components/ui/custom/rich-text-editor copy";
import { useGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { useEffect, useMemo, useState } from "react";
import { NotificationActionType } from "@/data/enums/workflows.enums";
import { EmailBadgeInput } from "@/components/ui/custom/custom-email-input";
import { SubjectWithPlaceholders } from "./SubjectWithPlaceholder";
import { getRequest } from "@/utils/api-functions";

interface ActionEditorProps {
  action: WorkflowAction;
  onActionChange: (action: WorkflowAction) => void;
  onRemove: () => void;
  disabled?: boolean;
}

export const ActionEditor = ({
  action,
  onActionChange,
  onRemove,
  disabled,
}: ActionEditorProps) => {
  const { data: allUsersResponse } = useGetAllUsersQuery(undefined);
  const userOptions = useMemo(() => {
    if (!allUsersResponse?.data) return [];
    return allUsersResponse.data.map((u) => ({
      label: `${u.first_name} ${u.last_name} (${u.email_id})`,
      value: u.id,
    }));
  }, [allUsersResponse]);

  const [selectUsersEnabled, setSelectUsersEnabled] = useState(
    Boolean((action as EmailAction | NotificationAction).user_ids?.length)
  );
  const [customEmailEnabled, setCustomEmailEnabled] = useState(
    Boolean((action as EmailAction).custom_email?.length)
  );

  const handleSelectUsersToggle = (checked: boolean) => {
    setSelectUsersEnabled(checked);
    if (!checked) {
      onActionChange({
        ...(action as EmailAction | NotificationAction),
        user_ids: [],
      });
    }
  };

  const handleCustomEmailToggle = (checked: boolean) => {
    setCustomEmailEnabled(checked);
    if (!checked) {
      onActionChange({ ...(action as EmailAction), custom_email: [] });
    }
  };
  const [placeholders, setPlaceholders] = useState<any[]>([]);

  useEffect(() => {
    const fetchPlaceholders = async () => {
      try {
        const response = await getRequest(
          "/case-workflow-rules/creation/fetch/placeholders"
        );

        if (response.success && Array.isArray(response.data?.data)) {
          const formatted = response.data.data.map((ph: string) => ({
            key: `{{${ph}}}`,
            label: ph.replace(/_/g, " "),
          }));
          setPlaceholders(formatted);
        } else {
          console.warn("Unexpected placeholder response format:", response);
        }
      } catch (err) {
        console.error("Failed to fetch placeholders:", err);
      }
    };

    fetchPlaceholders();
  }, []);

  if (action.notification_action_type === NotificationActionType.EMAIL) {
    const emailAction = action as EmailAction;
    const handlePlaceholderInsert = (placeholderKey: string) => {
      onActionChange({
        ...emailAction,
        body: `${emailAction.body || ""} ${placeholderKey}`,
      });
    };

    return (
      <Card className="mt-2 border border-primary/30 shadow-none pb-6">
        <div className="flex justify-between items-center mb-4 p-4 pb-0">
          <H4 className="flex gap-4 items-center">
            <MdOutlineOfflineBolt />
            Emails
          </H4>
          <DeleteButton onClick={onRemove} size="xs" disabled={disabled} />
        </div>
        <div className="space-y-4 ml-12 mb-4 pr-6">
          <Paragraph>Send Email To</Paragraph>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="email-assignedUser"
                checked={emailAction.notify_assigned_user}
                onCheckedChange={(checked) =>
                  onActionChange({
                    ...emailAction,
                    notify_assigned_user: Boolean(checked),
                  })
                }
                disabled={disabled}
              />
              <Label htmlFor="email-assignedUser">Assigned User</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="email-departmentHead"
                checked={emailAction.notify_department_head}
                onCheckedChange={(checked) =>
                  onActionChange({
                    ...emailAction,
                    notify_department_head: Boolean(checked),
                  })
                }
                disabled={disabled}
              />
              <Label htmlFor="email-departmentHead">Department Head</Label>
            </div>
            <div className="flex items-start space-x-2">
              <Checkbox
                id="email-selectUsers-toggle"
                checked={selectUsersEnabled}
                onCheckedChange={handleSelectUsersToggle}
                disabled={disabled}
              />
              <div className="grid w-full gap-1.5">
                <Label
                  htmlFor="email-selectUsers-toggle"
                  className={`${disabled && "text-gray-400"}`}
                >
                  Select Users
                </Label>
                {selectUsersEnabled && (
                  <MultiSelectNew
                    placeholder="Select Users"
                    options={userOptions}
                    selectedValues={emailAction.user_ids || []}
                    onChange={(values: string[]) =>
                      onActionChange({ ...emailAction, user_ids: values })
                    }
                    className="mt-1"
                    disabled={disabled}
                  />
                )}
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <Checkbox
                id="email-customEmail-toggle"
                checked={customEmailEnabled}
                onCheckedChange={handleCustomEmailToggle}
                disabled={disabled}
              />
              <div className="grid w-full gap-1.5">
                <Label
                  htmlFor="email-customEmail-toggle"
                  className={`${disabled && "text-gray-400"}`}
                >
                  Custom Email
                </Label>
                {customEmailEnabled && (
                  <EmailBadgeInput
                    value={emailAction.custom_email || []}
                    onChange={(newVals) =>
                      onActionChange({ ...emailAction, custom_email: newVals })
                    }
                    placeholder="Type email address and press enter"
                    disabled={disabled || false}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <hr />
        <div className="space-y-4 ml-12 mt-4 pr-6">
          <div className="space-y-4">
            <div>
              <SubjectWithPlaceholders
                id="email-subject"
                value={emailAction.subject}
                onChange={(val) =>
                  onActionChange({ ...emailAction, subject: val })
                }
                disabled={disabled}
                placeholders={placeholders}
              />
            </div>
            <div>
              <Label
                htmlFor="email-body"
                className={`${disabled && "text-gray-400"}`}
              >
                Body
              </Label>
              <RichTextEditor
                value={emailAction.body}
                onChange={(newBody) =>
                  onActionChange({ ...emailAction, body: newBody })
                }
                placeholder="Compose your email body here..."
                placeholders={placeholders}
                onPlaceholderInsert={handlePlaceholderInsert}
                className="min-h-[200px]"
                disabled={disabled}
              />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (
    action.notification_action_type ===
    ("SYSTEM_NOTIFICATION" as NotificationActionType)
  ) {
    const notificationAction = action as NotificationAction;
    const handlePlaceholderInsert = (placeholderKey: string) => {
      onActionChange({
        ...notificationAction,
        body: `${notificationAction.body || ""} ${placeholderKey}`,
      });
    };

    return (
      <Card className="mt-4 border border-primary/30 shadow-none pb-6">
        <div className="flex justify-between items-center mb-4 p-4 pb-0">
          <H4 className="flex gap-4 items-center">
            <MdOutlineOfflineBolt />
            Notifications
          </H4>
          <DeleteButton onClick={onRemove} size="xs" />
        </div>
        <div className="space-y-4 ml-12 mb-4 pr-6">
          <Paragraph>Send Notification To</Paragraph>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="notification-assignedUser"
                checked={notificationAction.notify_assigned_user}
                onCheckedChange={(checked) =>
                  onActionChange({
                    ...notificationAction,
                    notify_assigned_user: Boolean(checked),
                  })
                }
              />
              <Label htmlFor="notification-assignedUser">Assigned User</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="notification-departmentHead"
                checked={notificationAction.notify_department_head}
                onCheckedChange={(checked) =>
                  onActionChange({
                    ...notificationAction,
                    notify_department_head: Boolean(checked),
                  })
                }
              />
              <Label htmlFor="notification-departmentHead">
                Department Head
              </Label>
            </div>
            <div className="flex items-start space-x-2">
              <Checkbox
                id="notification-selectUsers-toggle"
                checked={selectUsersEnabled}
                onCheckedChange={handleSelectUsersToggle}
              />
              <div className="grid w-full gap-1.5">
                <Label htmlFor="notification-selectUsers-toggle">
                  Select Users
                </Label>
                {selectUsersEnabled && (
                  <MultiSelectNew
                    placeholder="Select Users"
                    options={userOptions}
                    selectedValues={notificationAction.user_ids || []}
                    onChange={(values: string[]) =>
                      onActionChange({
                        ...notificationAction,
                        user_ids: values,
                      })
                    }
                    className="mt-1"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <hr />
        <div className="space-y-4 ml-12 mt-4 pr-6">
          <div className="space-y-4">
            <SubjectWithPlaceholders
              id="notification-subject"
              value={notificationAction.subject}
              onChange={(val) =>
                onActionChange({ ...notificationAction, subject: val })
              }
              disabled={disabled}
              placeholders={placeholders}
            />
            <div>
              <Label htmlFor="notification-body">Body</Label>
              <RichTextEditor
                value={notificationAction.body}
                onChange={(newBody) =>
                  onActionChange({ ...notificationAction, body: newBody })
                }
                placeholder="Compose your notification body here..."
                placeholders={placeholders}
                onPlaceholderInsert={handlePlaceholderInsert}
                className="min-h-[200px]"
              />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return null;
};
