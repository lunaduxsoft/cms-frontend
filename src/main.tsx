import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store/store.ts";
import { Toaster } from "@/components/ui/sonner";
import { ToastProvider } from "./components/toast/ToastProvider.tsx";
import { getSubhost } from "@/utils/api-functions.ts";

const setFavicon = (iconUrl: string) => {
  let favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement;

  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }

  favicon.href = iconUrl;
};

const subhost = getSubhost();

const asianHosts = ["asianpaints", "ppgasianpaints"];

if (asianHosts.includes(subhost)) {
  setFavicon("/asian_paints_favicon.ico");
} else {
  setFavicon("/favicon.ico");
}

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <BrowserRouter>
      <ToastProvider>
        <App />
        <Toaster closeButton={true} />
      </ToastProvider>
    </BrowserRouter>
  </Provider>
);
