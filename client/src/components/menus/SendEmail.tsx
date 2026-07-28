import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Send,
  Loader2,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Mail,
  FileText,
  AlertTriangle,
  UserCircle2,
} from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
} from "../ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { api } from "@/api/axiosInstance";

interface Dropdown {
  value: string;
  label: string;
  subject?: string;
  body?: string;
  associatedRole?: string;
}

interface QueueRow {
  id: string;
  profileId: string;
  templateId: string;
  profileName: string;
  templateSubject: string;
  receivers: string;
  receiverCount: number;
  status: "pending" | "sending" | "sent" | "failed";
  error?: string;
}

const SendEmail = () => {
  const [profiles, setProfiles] = useState<Dropdown[]>([]);
  const [templates, setTemplates] = useState<Dropdown[]>([]);
  const [hasCredential, setHasCredential] = useState<boolean>(true);

  const [isLoading, setIsLoading] = useState(true);

  // Form state
  const [selectedProfile, setSelectedProfile] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [receivers, setReceivers] = useState<string>("");
  const [isSending, setIsSending] = useState(false);

  // Queue state
  const [queueRows, setQueueRows] = useState<QueueRow[]>([]);
  const [isQueueSending, setIsQueueSending] = useState(false);

  const selectedProfileObj = profiles.find((p) => p.value === selectedProfile);
  const selectedTemplateObj = templates.find(
    (t) => t.value === selectedTemplate,
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [profileRes, templateRes] = await Promise.all([
          api.get(`/profiles/dropdown`),
          api.get(`/emails/dropdown`),
        ]);

        setProfiles(profileRes.data?.data || []);
        setTemplates(templateRes.data?.data || []);

        try {
          const credRes = await api.get(`/email-credentials`);
          const creds = credRes.data?.data || [];
          setHasCredential(creds.some((c: any) => c.isActive));
        } catch {
          setHasCredential(true);
        }
      } catch {
        toast.error("Failed to load data. Please refresh.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const parseReceivers = (text: string): string[] =>
    text
      .split(/[\n,]+/)
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

  const parsedReceivers = parseReceivers(receivers);

  const validateForm = (): boolean => {
    if (!selectedProfile) {
      toast.error("Please select a Job Profile.");
      return false;
    }
    if (!selectedTemplate) {
      toast.error("Please select an Email Template.");
      return false;
    }
    if (parsedReceivers.length === 0) {
      toast.error("Please enter at least one recipient email.");
      return false;
    }
    return true;
  };



  const handleAddToQueue = () => {
    if (!validateForm()) return;

    setQueueRows((prev) => [
      ...prev,
      {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
        profileId: selectedProfile,
        templateId: selectedTemplate,
        profileName: selectedProfileObj?.label || "Profile",
        templateSubject: selectedTemplateObj?.subject || "Template",
        receivers: parsedReceivers.join(", "),
        receiverCount: parsedReceivers.length,
        status: "pending",
      },
    ]);
    toast.success("Added to queue!");
    setReceivers("");
  };

  const handleSendQueue = async () => {
    const pending = queueRows.filter(
      (r) => r.status === "pending" || r.status === "failed",
    );
    if (pending.length === 0) return toast.error("No pending campaigns to send.");

    setIsQueueSending(true);
    let ok = 0;
    let fail = 0;

    for (const row of queueRows) {
      if (row.status === "sent") continue;
      setQueueRows((prev) =>
        prev.map((r) =>
          r.id === row.id ? { ...r, status: "sending", error: undefined } : r,
        ),
      );
      try {
        await api.post(`/emails/send`, {
          profileId: row.profileId,
          templateId: row.templateId,
          receivers: row.receivers,
        });
        setQueueRows((prev) =>
          prev.map((r) => (r.id === row.id ? { ...r, status: "sent" } : r)),
        );
        ok++;
      } catch (error: any) {
        setQueueRows((prev) =>
          prev.map((r) =>
            r.id === row.id
              ? {
                  ...r,
                  status: "failed",
                  error: error.response?.data?.message || "Failed",
                }
              : r,
          ),
        );
        fail++;
      }
    }

    setIsQueueSending(false);
    if (fail === 0) toast.success(`All ${ok} campaign(s) sent!`);
    else toast.warning(`${ok} sent, ${fail} failed.`);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Loading profiles & templates…
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* ── Alert banner ── */}
      {!hasCredential && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-amber-800 dark:text-amber-300">
          <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0" />
          <div className="text-sm">
            <span className="font-semibold">No active credential.</span> Add a
            Gmail App Password in <strong>Email Settings</strong> to enable
            sending.
          </div>
        </div>
      )}

      {/* ── Compose card ── */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4 border-b border-border/50">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-950/60">
              <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            Compose Campaign
          </CardTitle>
          <CardDescription className="text-xs">
            Pick a profile + template, enter recipients, then Send Now or queue
            for batch dispatch.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleAddToQueue} className="space-y-5">
            {/* ── Profile select ── */}
            <div className="space-y-1.5">
              <Label
                htmlFor="profile"
                className="text-sm font-medium flex items-center gap-1.5"
              >
                <UserCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                Job Profile
              </Label>

              <Select
                value={selectedProfile || undefined}
                onValueChange={(value) => setSelectedProfile(value ?? "")}
              >
                <SelectTrigger
                  id="profile"
                  className={`h-11 transition-all duration-200 ${
                    selectedProfile
                      ? "border-indigo-400 dark:border-indigo-600 ring-1 ring-indigo-200 dark:ring-indigo-900/60"
                      : ""
                  }`}
                >
                  <SelectValue
                    placeholder={
                      profiles.length === 0
                        ? "No profiles found — create one first"
                        : "Choose a job profile…"
                    }
                  />
                </SelectTrigger>

                <SelectContent className="rounded-xl shadow-xl">
                  {profiles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center text-sm text-muted-foreground gap-2">
                      <UserCircle2 className="h-6 w-6 text-muted-foreground/30" />
                      <span>No profiles yet. Create one first.</span>
                    </div>
                  ) : (
                    profiles.map((profile) => (
                      <SelectItem
                        key={profile.value}
                        value={profile.label}
                        className="py-2.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-50 dark:bg-indigo-950/50 shrink-0">
                            <UserCircle2 className="h-3.5 w-3.5 text-indigo-500" />
                          </div>

                          <span className="text-sm font-medium">
                            {profile.label}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* ── Template select ── */}
            <div className="space-y-1.5">
              <Label
                htmlFor="template"
                className="text-sm font-medium flex items-center gap-1.5"
              >
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                Email Template
              </Label>
              <Select
                value={selectedTemplate || undefined}
                onValueChange={(value) => setSelectedTemplate(value ?? "")}
                disabled={templates.length === 0}
              >
                <SelectTrigger
                  id="template"
                  className={`h-11 transition-all duration-200
                    ${
                      selectedTemplate
                        ? "border-purple-400 dark:border-purple-600 ring-1 ring-purple-200 dark:ring-purple-900/60"
                        : ""
                    }
                  `}
                >
                  <SelectValue
                    placeholder={
                      templates.length === 0
                        ? "No templates — create a profile first"
                        : "Choose an email template…"
                    }
                  />
                </SelectTrigger>
                <SelectContent className="rounded-xl shadow-xl border-border/60">
                  {templates.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center text-sm text-muted-foreground gap-1">
                      <FileText className="h-6 w-6 text-muted-foreground/40" />
                      <span>No templates yet</span>
                    </div>
                  ) : (
                    templates.map((template) => (
                      <SelectItem
                        key={template.value}
                        value={template.label}
                        className="py-2.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-purple-50 dark:bg-purple-950/40 shrink-0">
                            <FileText className="h-3.5 w-3.5 text-purple-500" />
                          </div>

                          <span className="text-sm font-medium">
                            {template.label}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

          

            {/* ── Receivers textarea ── */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="receivers"
                  className="text-sm font-medium flex items-center gap-1.5"
                >
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  Recipient Emails
                </Label>
                {parsedReceivers.length > 0 && (
                  <Badge variant="secondary" className="text-xs h-5 px-2">
                    {parsedReceivers.length} recipient
                    {parsedReceivers.length > 1 ? "s" : ""}
                  </Badge>
                )}
              </div>
              <Textarea
                id="receivers"
                placeholder="hr@company1.com, recruiter@company2.com&#10;(or one per line)"
                value={receivers}
                onChange={(e) => setReceivers(e.target.value)}
                className="min-h-[96px] text-sm resize-none focus-visible:ring-indigo-300 dark:focus-visible:ring-indigo-800"
                required
              />
              <p className="text-[11px] text-muted-foreground">
                Separate emails by comma or new line. Each address receives its
                own email.
              </p>
            </div>

            {/* ── Action buttons ── */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
           
              <Button
                type="submit"
                variant="outline"
                onClick={handleAddToQueue}
                disabled={isSending || isQueueSending}
                className="sm:w-auto"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add to Queue
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* ── Queue table ── */}
      {queueRows.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="pb-3 border-b border-border/50 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                Queued Campaigns
                <Badge variant="outline" className="text-xs">
                  {queueRows.length}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Campaigns dispatched sequentially on "Send Queue".
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setQueueRows([])}
              disabled={isQueueSending}
              className="text-xs text-muted-foreground hover:text-destructive h-8"
            >
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              Clear
            </Button>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-xs font-semibold">
                      Profile
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Template
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Recipients
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-right">
                      Remove
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {queueRows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-muted/20">
                      <TableCell className="text-xs max-w-[120px]">
                        <span className="truncate block">
                          {row.profileName}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs max-w-[180px]">
                        <span
                          className="truncate block"
                          title={row.templateSubject}
                        >
                          {row.templateSubject}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px] h-5">
                          {row.receiverCount}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {row.status === "pending" && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            <Clock className="h-3 w-3" /> Pending
                          </span>
                        )}
                        {row.status === "sending" && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 font-medium">
                            <Loader2 className="h-3 w-3 animate-spin" /> Sending
                          </span>
                        )}
                        {row.status === "sent" && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="h-3 w-3" /> Sent
                          </span>
                        )}
                        {row.status === "failed" && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] text-red-600 dark:text-red-400 font-medium"
                            title={row.error}
                          >
                            <AlertCircle className="h-3 w-3" /> Failed
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            setQueueRows((prev) =>
                              prev.filter((r) => r.id !== row.id),
                            )
                          }
                          disabled={isQueueSending || row.status === "sending"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSendQueue}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
                disabled={
                  isQueueSending ||
                  !queueRows.some(
                    (r) => r.status === "pending" || r.status === "failed",
                  )
                }
              >
                {isQueueSending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                {isQueueSending ? "Processing…" : "Send Queue"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SendEmail;