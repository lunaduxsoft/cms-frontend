const errorMessages = {
  GENERIC_ERROR: "An unexpected error occurred. Please try again.",
  INVALID_INPUT: "Invalid input provided. Please check your data.",
  PERMISSION_DENIED:
    "You do not have the necessary permissions to perform this action.",
  NOT_FOUND: "The requested resource could not be found.",
  SERVICE_UNAVAILABLE:
    "The service is currently unavailable. Please try again later.",
  TIMEOUT:
    "The operation timed out. Please check your network connection or try again.",

  AUTHENTICATION_FAILED: "Authentication failed. Invalid username or password.",
  SESSION_EXPIRED: "Your session has expired. Please log in again.",
  ACCOUNT_LOCKED:
    "Your account has been locked due to multiple failed login attempts.",
  UNAUTHORIZED_ACCESS:
    "Unauthorized access. You are not allowed to access this resource.",

  NETWORK_DISCONNECTED:
    "No internet connection. Please check your network settings.",
  SERVER_CONNECTION_FAILED:
    "Could not connect to the server. Please try again later.",

  DUPLICATE_ENTRY: "A record with this information already exists.",
  MISSING_REQUIRED_FIELD: "A required field is missing.",
  INVALID_FORMAT: "The data provided is in an invalid format.",
  DATA_TOO_LARGE: "The data provided exceeds the maximum allowed size.",

  FILE_NOT_FOUND: "The specified file was not found.",
  FILE_READ_ERROR: "Error reading the file.",
  FILE_WRITE_ERROR: "Error writing to the file.",
  DISK_FULL: "Not enough space on disk.",

  DATABASE_CONNECTION_ERROR: "Failed to connect to the database.",
  QUERY_FAILED: "The database query failed.",
  TRANSACTION_FAILED: "The database transaction could not be completed.",
  DOWNLOAD_FAILED: "Failed to download the file. Please try again.",

  PRODUCT_OUT_OF_STOCK: "The requested product is currently out of stock.",
  INVALID_ORDER_STATUS: "The order status is invalid for this operation.",
  USER_INACTIVE: "The user account is inactive.",
};

export default errorMessages;
