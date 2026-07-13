import { useAuthStore } from "@/hooks/useAuthStore";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Loader2 } from "lucide-react";
import { api } from "@/api/axiosInstance";

const RestPassword = ({
  setPage,
}: {
  setPage: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const [_, setSearchParams] = useSearchParams();

  const logout = useAuthStore((state) => state.logout);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    newPassword: "",
    oldPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    // Clear targeted field error instantly when user types
    if (errors[id]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  const handlePageSwitch = (nextPage: string) => {
    setPage(nextPage);
    setFormData({ oldPassword: "", newPassword: "" });
    setErrors({});
  };
  const validateForm = (): boolean => {
    const currentErrors: Record<string, string> = {};

    if (!formData.oldPassword) {
      currentErrors.oldPassword = "Current Password field is required.";
    } else if (formData.oldPassword.length < 6) {
      currentErrors.oldPassword =
        "Current Password must be at least 6 characters long.";
    }
    if (!formData.newPassword) {
      currentErrors.newPassword = "New Password field is required.";
    } else if (formData.newPassword.length < 6) {
      currentErrors.newPassword =
        "New Password must be at least 6 characters long.";
    }

    setErrors(currentErrors);
    return Object.keys(currentErrors).length === 0;
  };
  const handleSubmit = async (e: React.ChangeEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/rest-password", formData);
      setSearchParams({});
      logout();
       navigate("/");
    } catch (err: any) {
      const apiMessage =
        err.response?.data?.message ||
        "An operational system authentication error occurred.";
      setErrors({ server: apiMessage });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Card className="w-full max-w-md border-slate-200 shadow-xl dark:border-slate-800">
      {errors.server && (
        <div className="mx-6 mt-6 p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-600 dark:bg-red-950/40 dark:border-red-900 dark:text-red-400">
          {errors.server}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Welcome back
          </CardTitle>
          <CardDescription>
            Change your password
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 mb-2">
         <div className="grid gap-2">
            <Label htmlFor="password" isRequired={true}>
              Current Password
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.oldPassword}
              onChange={handleInputChange}
              className={
                errors.oldPassword
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }
            />
            {errors.oldPassword && (
              <span className="text-xs text-red-500">{errors.oldPassword}</span>
            )}
          </div>
         <div className="grid gap-2">
            <Label htmlFor="password" isRequired={true}>
              New Password
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.newPassword}
              onChange={handleInputChange}
              className={
                errors.newPassword
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }
            />
            {errors.newPassword && (
              <span className="text-xs text-red-500">{errors.newPassword}</span>
            )}
          </div>
       
          <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reset
          </Button>
        </CardContent>
        <CardFooter className="flex flex-wrap items-center justify-center gap-1 text-sm text-foreground">
          <button
            type="button"
            onClick={() => handlePageSwitch("signin")}
            className="font-medium text-primary cursor-pointer hover:underline"
          >
              Go Back
          </button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default RestPassword;
