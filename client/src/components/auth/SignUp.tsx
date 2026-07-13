import { useAuthStore } from "@/hooks/useAuthStore";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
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

const SignUp = ({
  setPage,
}: {
  setPage: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const [_, setSearchParams] = useSearchParams();
  const setUser = useAuthStore((state) => state.setUser);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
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
    setFormData({ name: "", email: "", phone: "", password: "" });
    setErrors({});
  };
  const validateForm = (): boolean => {
    const currentErrors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      currentErrors.name = "Name field is required.";
    }

    if (!formData.email.trim()) {
      currentErrors.email = "Email address is required.";
    } else if (!emailRegex.test(formData.email)) {
      currentErrors.email = "Please enter a valid email layout address.";
    }

    if (!formData.phone.trim()) {
      currentErrors.phone = "Phone tracking number is required.";
    }

    if (!formData.password) {
      currentErrors.password = "Password field is required.";
    } else if (formData.password.length < 6) {
      currentErrors.password = "Password must be at least 6 characters long.";
    }

    setErrors(currentErrors);
    return Object.keys(currentErrors).length === 0;
  };
  const handleSubmit = async (e: React.ChangeEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await api.post("/auth/register", formData);
      handlePageSwitch("signin");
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
            Create an account
          </CardTitle>
          <CardDescription>
            Enter your details below to create your account
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name" isRequired={true}>
              Name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleInputChange}
              className={
                errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
              }
            />
            {errors.name && (
              <span className="text-xs text-red-500">{errors.name}</span>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email" isRequired={true}>
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleInputChange}
              className={
                errors.email ? "border-red-500 focus-visible:ring-red-500" : ""
              }
            />
            {errors.email && (
              <span className="text-xs text-red-500">{errors.email}</span>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone" isRequired={true}>
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={handleInputChange}
              className={
                errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""
              }
            />
            {errors.phone && (
              <span className="text-xs text-red-500">{errors.phone}</span>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password" isRequired={true}>
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              className={
                errors.password
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }
            />
            {errors.password && (
              <span className="text-xs text-red-500">{errors.password}</span>
            )}
          </div>
          <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
          </Button>
        </CardContent>
        <CardFooter className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => handlePageSwitch("signin")}
            className="font-medium text-primary hover:underline"
          >
            Sign in
          </button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default SignUp;
