import { useState } from "react";

const KEY = "bcr_admin_pw";

export function useAdminPassword() {
  const [password, setPasswordState] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(KEY) ?? "";
  });

  const setPassword = (pw: string) => {
    setPasswordState(pw);
    if (typeof window !== "undefined") {
      if (pw) window.localStorage.setItem(KEY, pw);
      else window.localStorage.removeItem(KEY);
    }
  };

  return { password, setPassword };
}
