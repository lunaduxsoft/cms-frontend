/* eslint-disable no-empty */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import BASE_URL from "./config";
import { forceLogout } from "./force-logout";

export const getSubhost = () => {
  const { hostname } = window.location;
  if (hostname === "localhost") return "hexa";
  return hostname.split(".")[0];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function handleUnauthorized(data: any) {
  const status = data?.statusCode || data?.status || data?.response?.status;
  const message = data?.error || data?.message || data?.response?.data?.error;

  if (status === 401 && String(message).includes("Unauthorized")) {
    forceLogout("/session-timeout");
  }
}

export async function parseJsonResponse(response: Response) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let result: any = {};
  try {
    result = await response.json();
  } catch {}
  handleUnauthorized(result);
  if (!response.ok) {
    throw new Error(result?.message || response.statusText || "Request Failed");
  }
  return result;
}

export const postRequest = async (
  endpoint: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any,
  customHeaders?: Record<string, string>
) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      subhost: getSubhost(),
      ...(customHeaders || {}),
    };
    const response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
      credentials: "include",
    });
    const result = await parseJsonResponse(response);
    if (!response.ok) throw new Error(result.message || "Request Failed");
    return { success: true, data: result };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return { success: false, error: error };
  }
};

export const getRequest = async (endpoint: string) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        subhost: getSubhost(),
      },
      credentials: "include",
    });

    const result = await parseJsonResponse(response);
    if (!response.ok) throw new Error(result.message || "Request Failed");

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const getRequestWithBody = async (
  endpoint: string,
  body: Record<string, any>
) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        subhost: getSubhost(),
      },
      credentials: "include",
      body: JSON.stringify(body),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Request Failed");

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const putRequest = async (endpoint: string, data: any) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;

    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        subhost: getSubhost(),
      },
      credentials: "include",
      body: JSON.stringify(data),
    });

    const result = await parseJsonResponse(response);

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const patchRequest = async (endpoint: string, data: any) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const response = await fetch(apiUrl, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        subhost: getSubhost(),
      },
      body: JSON.stringify(data),
      credentials: "include",
    });

    const result = await parseJsonResponse(response);
    if (!response.ok) throw new Error(result.message || "Request Failed");

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const deleteRequest = async (endpoint: string) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const response = await fetch(apiUrl, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        subhost: getSubhost(),
      },
      credentials: "include",
    });

    const result = await parseJsonResponse(response);
    if (!response.ok) throw new Error(result.message || "Request Failed");

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const postFormDataRequest = async (
  endpoint: string,
  formData: FormData,
  customHeaders?: Record<string, string>,
  method: "POST" | "PUT" | "PATCH" = "POST"
) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      subhost: getSubhost(),
      ...(customHeaders || {}),
    };

    const response = await fetch(apiUrl, {
      method,
      headers,
      body: formData,
      credentials: "include",
    });

    const result = await parseJsonResponse(response);

    if (!response.ok) throw new Error(result.message || "Request Failed");

    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const getRequestWithBlob = async (
  endpoint: string,
  options?: RequestInit & { responseType?: "blob" }
) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;

    const headers = new Headers({
      "Content-Type": "application/json",
      subhost: getSubhost(),
      ...(options?.headers || {}),
    });

    const { responseType, ...fetchOptions } = options || {};

    const response = await fetch(apiUrl, {
      method: "GET",
      headers,
      credentials: "include",
      ...fetchOptions,
    });

    if (!response.ok) {
      try {
        const json = await response.json();
        handleUnauthorized(json);
        throw new Error(json?.message || "Request failed");
      } catch {
        throw new Error(response.statusText);
      }
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get("content-disposition");

    return { success: true, data: blob, contentDisposition };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
export const postRequestWithBlob = async (
  endpoint: string,
  data: any,
  customHeaders?: Record<string, string>
) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      subhost: getSubhost(),
      ...(customHeaders || {}),
    };

    const response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
      credentials: "include",
    });

    if (!response.ok) {
      try {
        const errorJson = await response.json();
        handleUnauthorized(errorJson);
        throw new Error(errorJson?.message || response.statusText);
      } catch {
        throw new Error(response.statusText);
      }
    }

    const blob = await response.blob();
    const contentDisposition = response.headers.get("content-disposition");

    return { success: true, data: blob, contentDisposition };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

export const postRequestUnauth = async (
  endpoint: string,
  data: any,
  customHeaders?: Record<string, string>
) => {
  try {
    const apiUrl = `${BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      subhost: getSubhost(),
      ...(customHeaders || {}),
    };
    const response = await fetch(apiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
      credentials: "include",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Request Failed");
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error };
  }
};
