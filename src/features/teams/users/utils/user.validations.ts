import { z } from "zod";

export const userSchema = z.object({
  employee_id: z.string().max(50).optional(),
  first_name: z.string().min(1).max(50),
  middle_name: z.string().min(0).max(50).optional(),
  last_name: z.string().min(1).max(50),
  email_id: z.string().email().max(254),
  mobile_number: z.string().regex(/^\d{7,15}$/),
  country_id: z.string().uuid(),
  reporting_manager_id: z.string().uuid().optional(),
  group_ids: z.array(z.string()).min(0).optional(),
  timezone_id: z.string(),
  designation: z.string().min(2).max(100),
  role_ids: z.array(z.string()).min(1),
  send_invite: z.boolean().optional(),
});

export const updateUserSchema = z.object({
  first_name: z.string().min(1).max(50),
  middle_name: z.string().min(0).max(50).optional(),
  last_name: z.string().min(1).max(50),
  email_id: z.string().email().max(254),
  mobile_number: z.string().regex(/^\d{7,15}$/),
  reporting_manager_id: z.string().uuid().nullable().optional(),
  designation: z.string().min(2).max(100),
  group_ids: z.array(z.string()).min(0).optional(),
  role_ids: z.array(z.string()).min(1),
});
