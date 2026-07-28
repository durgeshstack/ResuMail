import { useState, useEffect } from "react";

import { toast } from "sonner";
import { Plus, Trash2, Edit2, KeyRound, Mail, AlertCircle, Loader2 } from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { api } from "@/api/axiosInstance";


interface EmailCredential {
  _id: string;
  email: string;
  appPassword: string;
  isActive: boolean;
  createdAt: string;
}

const EmailSetting = () => {
  const [credentials, setCredentials] = useState<EmailCredential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ email: "", appPassword: "" });

  // Delete Alert State
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCredentials = async () => {
    try {
      setIsLoading(true);
      const res = await api.get(`/email-credentials`);
      setCredentials(res.data?.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch credentials");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const handleOpenModal = (cred?: EmailCredential) => {
    if (cred) {
      setEditingId(cred._id);
      setFormData({ email: cred.email, appPassword: cred.appPassword });
    } else {
      setEditingId(null);
      setFormData({ email: "", appPassword: "" });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.appPassword) {
      toast.error("Please fill in both fields");
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingId) {
        await api.put(`/email-credentials/${editingId}`, formData);
        toast.success("Credential updated successfully");
      } else {
        await api.post(`/email-credentials`, formData);
        toast.success("Credential added successfully");
      }
      setIsModalOpen(false);
      fetchCredentials();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save credential");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      // Optimistic update
      setCredentials(prev => prev.map(c => c._id === id ? { ...c, isActive: !currentStatus } : c));
      
      await api.put(`/email-credentials/${id}`, { isActive: !currentStatus });
      toast.success(currentStatus ? "Credential deactivated" : "Credential activated");
    } catch (error: any) {
      // Revert on error
      setCredentials(prev => prev.map(c => c._id === id ? { ...c, isActive: currentStatus } : c));
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const confirmDelete = (id: string) => {
    setDeletingId(id);
    setIsAlertOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await api.delete(`/email-credentials/${deletingId}`);
      toast.success("Credential deleted successfully");
      setIsAlertOpen(false);
      fetchCredentials();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete credential");
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Email Settings</h2>
        <p className="text-muted-foreground">
          Manage your email credentials to send outreach campaigns directly from your account.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle>Saved Credentials</CardTitle>
            <CardDescription>
              Add your Gmail App Passwords to enable sending.
            </CardDescription>
          </div>
          <Button onClick={() => handleOpenModal()}>
            <Plus className="mr-2 h-4 w-4" /> Add Credential
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : credentials.length === 0 ? (
            <div className="text-center p-8 border-2 border-dashed rounded-lg">
              <KeyRound className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
              <h3 className="text-sm font-semibold">No credentials found</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                You haven't added any email credentials yet.
              </p>
              <Button variant="outline" onClick={() => handleOpenModal()}>
                Add your first credential
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Added On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {credentials.map((cred) => (
                  <TableRow key={cred._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {cred.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={cred.isActive} 
                          onCheckedChange={() => handleToggleActive(cred._id, cred.isActive)} 
                        />
                        <span className="text-xs text-muted-foreground">
                          {cred.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(cred.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleOpenModal(cred)}
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => confirmDelete(cred._id)}
                          className="hover:bg-destructive/10 hover:text-destructive"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Credential" : "Add Email Credential"}</DialogTitle>
              <DialogDescription>
                We need an App Password to send emails securely. Do NOT use your regular email password.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g. you@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="appPassword">App Password</Label>
                <Input
                  id="appPassword"
                  type="password"
                  placeholder="16-character app password"
                  value={formData.appPassword}
                  onChange={(e) => setFormData({ ...formData, appPassword: e.target.value })}
                  required
                />
                <p className="text-xs text-muted-foreground flex items-start gap-1 mt-1">
                  <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
                  <span>
                    To generate an App Password in Gmail: Go to Google Account Manage -{">"} Security -{">"} 2-Step Verification -{">"} App Passwords.
                  </span>
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingId ? "Save Changes" : "Add Credential"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this email credential from our servers. 
              You will no longer be able to send outreach emails using this account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete Credential
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EmailSetting;
