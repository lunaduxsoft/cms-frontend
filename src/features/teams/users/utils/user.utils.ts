export const formatUserUpdatePayload = (data: any) => ({
  first_name: data.first_name?.trim(),
  middle_name: data.middle_name?.trim() || "",
  last_name: data.last_name?.trim(),
  email_id: data.email_id?.trim(),
  mobile_number: data.mobile_number?.trim(),
  reporting_manager_id: data.reporting_manager_id?.trim() || null,
  designation: data.designation?.trim(),
  role_ids: Array.isArray(data.role_ids)
    ? data.role_ids
    : data.role_ids
    ? [data.role_ids]
    : [],
  group_ids: data.group_ids || [],
});

export const formatUserAddPayload = (
  data: any,
  updateRowData: any,
  userType: any
) => {
  const rawPayload = {
    ...(updateRowData ? {} : { employee_id: data.employee_id?.trim() }),
    first_name: data.first_name?.trim(),
    middle_name: data.middle_name?.trim(),
    last_name: data.last_name?.trim(),
    email_id: data.email_id?.trim(),
    mobile_number: data.mobile_number?.trim(),
    reporting_manager_id: data.reporting_manager_id?.trim(),
    group_ids: data.group_ids,
    designation: data.designation?.trim(),
    send_invite: data.send_invite,
    role_ids: data.role_ids,
    ...(updateRowData ? {} : { country_id: data.country_id }),
    ...(updateRowData ? {} : { timezone_id: data.timezone_id }),
    ...(updateRowData ? {} : { user_type: userType }),
  };
  return Object.entries(rawPayload).reduce((acc, [key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      if (key === "role_ids") {
        acc[key] = Array.isArray(value) ? value : [value];
      } else {
        acc[key] = value;
      }
    }
    return acc;
  }, {} as Record<string, any>);
};
