// import axios from "axios";
// // mport { getSubhost } from "./get-subhost"; // your existing function
// export const getSubhost = () => {
//   const { hostname } = window.location;
//   if (hostname === "localhost") return "hexa";
//   return hostname.split(".")[0];
// };
// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL, // whatever your API base URL is
// });

// api.interceptors.request.use((config) => {
//   config.headers["x-tenant-domain"] = getSubhost();
//   return config;
// });

// export default api;
