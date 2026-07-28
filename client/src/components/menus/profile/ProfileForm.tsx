import React, { useState, useEffect, useRef } from "react";
import { UploadCloud, X, Plus, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/api/axiosInstance";

// --- Types ---
export interface IJobProfile {
  _id?: string;
  resumeUrl?: string;
  targetRoles: string;
  skills: string[];
}

interface ProfileFormProps {
  initialData?: IJobProfile | null; // Pass data here if EDITING, pass null if ADDING
  onSubmitSuccess: () => void; // Callback to refresh the table and close the modal
  onCancel: () => void;
}

export function ProfileForm({
  initialData,
  onSubmitSuccess,
  onCancel,
}: ProfileFormProps) {
  // --- Form State ---
  const [file, setFile] = useState<File | null>(null);
  const [existingResumeUrl, setExistingResumeUrl] = useState<string>("");


  const [roleInput, setRoleInput] = useState("");

  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Populate Data for Edit Mode ---
  useEffect(() => {
    if (initialData) {
      setRoleInput(initialData.targetRoles || "");
      setSkills(initialData.skills || []);
      setExistingResumeUrl(initialData.resumeUrl || "");
    }
  }, [initialData]);

  // --- Tag Input Handlers (Roles & Skills) ---
  const handleAddTag = (
    e:
      | React.KeyboardEvent<HTMLInputElement>
      | React.MouseEvent<HTMLButtonElement>,
    type: "role" | "skill",
  ) => {
    if (e.type === "keydown" && (e as React.KeyboardEvent).key !== "Enter")
      return;
    e.preventDefault();

    if (type === "skill" && skillInput.trim()) {
      if (!skills.includes(skillInput.trim()))
        setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
      setErrors((prev) => ({ ...prev, skills: "" })); // Clear error
    }
  };

  const removeTag = (type:  "skill", index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Optional: Add file size/type validation here
      setFile(selectedFile);
      setErrors((prev) => ({ ...prev, file: "" })); // Clear error
    }
  };

  // --- Validation & Submission ---
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!roleInput)
      newErrors.roleInput = "Please enter role";
    if (skills.length === 0)
      newErrors.skills = "Please add at least one skill.";

    // Require a file if it's a new profile AND no existing URL exists
    if (!file && !existingResumeUrl && !initialData) {
      newErrors.file = "Please upload a resume.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // 1. Prepare FormData (Required because we are uploading a file)
      const formData = new FormData();
      if (file) {
        formData.append("resume", file);
      }

      formData.append("targetRoles", roleInput);
      formData.append("skills", JSON.stringify(skills));

      // 2. Determine API Method (POST for new, PUT for edit)
      const isEditMode = !!initialData?._id;
      const apiUrl = isEditMode ? `/profiles/${initialData._id}` : `/profiles`;
      const method = isEditMode ? "PUT" : "POST";

      const { data: response } = await api({
        method,
        url: apiUrl,
        data: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("response", response);
      onSubmitSuccess();
    } catch (error: any) {
      console.error("Submission error:", error);
      setErrors({ submit: "An error occurred while saving the profile." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleInput = (e: any) => {
    setRoleInput(e.target.value);
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-card text-card-foreground p-6 rounded-xl border border-border/40 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight">
          {initialData ? "Edit Job Profile" : "Create Job Profile"}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {initialData
            ? "Update the candidate's details and resume below."
            : "Fill in the details to add a new candidate profile."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* --- Target Roles --- */}
        <div className="space-y-2">
          <Label>
            Target Role <span className="text-red-500">*</span>
          </Label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. Full Stack Developer"
              value={roleInput}
              onChange={handleRoleInput}
              className="bg-background border-border/60 focus-visible:ring-primary/20"
            />
          </div>
          {errors.roleInput && (
            <p className="text-sm text-red-500">{errors.roleInput}</p>
          )}
        </div>

        {/* --- Skills --- */}
        <div className="space-y-2">
          <Label>
            Skills <span className="text-red-500">*</span>
          </Label>
          <div className="flex gap-2">
            <Input
              placeholder="e.g. React.js (Press Enter)"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => handleAddTag(e, "skill")}
              className="bg-background border-border/60 focus-visible:ring-primary/20"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={(e) => handleAddTag(e, "skill")}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {errors.skills && (
            <p className="text-sm text-red-500">{errors.skills}</p>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="flex items-center gap-1 bg-secondary text-secondary-foreground border border-border/50 px-3 py-1 rounded-md text-sm"
              >
                {skill}
                <X
                  className="h-3 w-3 cursor-pointer hover:text-red-500"
                  onClick={() => removeTag("skill", idx)}
                />
              </span>
            ))}
          </div>
        </div>

        {/* --- Resume Upload --- */}
        <div className="space-y-2">
          <Label>
            Resume Document <span className="text-red-500">*</span>
          </Label>

          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${errors.file ? "border-red-500 bg-red-500/5" : "border-border/60 hover:border-primary/50 hover:bg-muted/20"}`}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".pdf,.doc,.docx,image/*"
              onChange={handleFileChange}
            />

            {file ? (
              <div className="flex flex-col items-center text-primary">
                <FileText className="h-8 w-8 mb-2" />
                <span className="font-medium text-sm">{file.name}</span>
                <span className="text-xs text-muted-foreground mt-1">
                  Click to replace
                </span>
              </div>
            ) : existingResumeUrl ? (
              <div className="flex flex-col items-center text-primary">
                <FileText className="h-8 w-8 mb-2" />
                <span className="font-medium text-sm">
                  Current Resume Uploaded
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  Click to upload a new one and replace
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-muted-foreground">
                <UploadCloud className="h-8 w-8 mb-2 opacity-70" />
                <span className="font-medium text-sm text-foreground">
                  Click to upload PDF, DOC, or Image
                </span>
                <span className="text-xs mt-1">Max file size: 5MB</span>
              </div>
            )}
          </div>
          {errors.file && <p className="text-sm text-red-500">{errors.file}</p>}
        </div>

        {/* --- Global Error --- */}
        {errors.submit && (
          <p className="text-sm text-red-500 font-medium bg-red-500/10 p-3 rounded-md">
            {errors.submit}
          </p>
        )}

        {/* --- Form Actions --- */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-border/40">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary text-primary-foreground"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Save Changes" : "Create Profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
