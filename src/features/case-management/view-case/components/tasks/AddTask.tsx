import React, { useMemo, useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { useGetAllTaskListConfigsQuery } from "@/store/workspace_settings/modules/taskListModuleApiSlice";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useGetUsersByDepartmentQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";
import { useAssignTaskMutation } from "@/store/case-management/caseManagementApiSlice";
import { handleError } from "@/utils/shared.utils";
import { useForm } from "react-hook-form";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { taskAssignFormFields } from "@/data/fields/case-management/task-assign.fields";

interface AddTaskProps {
  isAddTaskOpen: boolean;
  onCloseAddTask: () => void;
  activeGroupLevel: any;
  caseId: string;
}

const AddTask: React.FC<AddTaskProps> = ({
  isAddTaskOpen,
  onCloseAddTask,
  activeGroupLevel,
  caseId,
}) => {
  const loggedInUser = useSelector((state: RootState) => state.auth.user);
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const { data: taskListDropdown } = useGetAllTaskListConfigsQuery();

  const taskListOptions =
    taskListDropdown?.data?.map((task: any) => ({
      id: task.id,
      label: task.name,
      value: task.id,
    })) || [];

  const [assignTask] = useAssignTaskMutation();

  const getActiveGroupId = (
    activeGroupLevel: any,
    loggedInUser: { id: string } | null
  ): string | null => {
    if (
      !activeGroupLevel ||
      !Array.isArray(activeGroupLevel) ||
      !loggedInUser
    ) {
      return null;
    }
    const myActiveGroup = activeGroupLevel.find((level: any) =>
      level?.case_group_level?.case_user_level?.some(
        (userLevel: any) => userLevel.assigned_user_id === loggedInUser.id
      )
    );
    return (
      myActiveGroup?.case_group_level?.group?.id ||
      activeGroupLevel?.[0]?.case_group_level?.group?.id ||
      null
    );
  };

  const groupId = useMemo(
    () => getActiveGroupId(activeGroupLevel, loggedInUser),
    [activeGroupLevel, loggedInUser]
  );

  const { data: usersResponse } = useGetUsersByDepartmentQuery(
    { id: groupId || "" },
    { skip: !groupId }
  );

  const users = usersResponse?.data ?? [];

  const assignUserOptions = useMemo(() => {
    return (users || [])
      .filter((user: any) => user.id !== loggedInUser?.id)
      .map((user: any) => ({
        id: user.id,
        label: `${user.first_name || ""} ${user.last_name || ""} (${
          user.email_id || ""
        })`.trim(),
        value: user.id,
      }));
  }, [users, loggedInUser]);

  const form = useForm({
    defaultValues: {
      task_list_id: "",
      assigned_user_id: "",
    },
  });

  const handleSaveTask = async (data: any) => {
    try {
      setIsSubmittingTask(true);
      const response = await assignTask({
        case_id: caseId,
        task_list_id: data.task_list_id,
        assigned_user_id: data.assigned_user_id,
      }).unwrap();
      toastApi.success(response?.message || "Task assigned successfully!");
      onCloseAddTask();
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmittingTask(false);
    }
  };

  return (
    <SheetModal
      title="Add Task"
      isOpen={isAddTaskOpen}
      onClose={onCloseAddTask}
      onSave={form.handleSubmit(handleSaveTask)}
      isSaving={isSubmittingTask}
    >
      <div className="p-6 space-y-3">
        <FormRenderer
          fields={taskAssignFormFields(taskListOptions, assignUserOptions)}
          register={form.register}
          control={form.control}
          errors={form.formState.errors}
          getValues={form.getValues}
        />
      </div>
    </SheetModal>
  );
};

export default AddTask;
