import  { useState } from "react";

import { Toaster } from "../ui/sonner";

import SignIn from "./SignIn";
import SignUp from "./SignUp";
import ForgetPassword from "./ForgetPassword";
import RestPassword from "./RestPassword";
import RestPasswordViaLink from "./RestPasswordViaLink";

interface AuthPagesProps {
  initialMode?: string;
}

export default function AuthPages({ initialMode = "signin" }: AuthPagesProps) {

  const [page, setPage] = useState(initialMode);

  let authComponent;
  switch (page) {
    case "signin":
      authComponent = <SignIn setPage={setPage} />;
      break;
    case "signup":
      authComponent = <SignUp setPage={setPage} />;
      break;
    case "forget":
      authComponent = <ForgetPassword setPage={setPage} />;
      break;
    case "reset":
      authComponent = <RestPassword setPage={setPage} />;
      break;
    default:
      authComponent = <RestPasswordViaLink setPage={setPage} />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8 dark:bg-slate-900">
      {authComponent}
      <Toaster position="top-right" closeButton richColors />
    </div>
  );
}
