import React, { useEffect, useState } from 'react';
import { api } from '../../../api/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../ui/card";
import { Button, buttonVariants } from "../../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Badge } from "../../ui/badge";
import { toast } from "sonner";
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { Edit2, Download, FileText, Sparkles, Loader2 } from 'lucide-react';

interface EmailTemplate {
  _id: string;
  associatedRole: string;
  subject: string;
  body: string;
  isActive: boolean;
  profileId?: {
    resumeUrl?: string;
    targetRoles?: string[];
  };
}

const TemplateList = () => {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  
  // Edit Form State
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/emails');
      setTemplates(data.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch email templates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleEditClick = (template: EmailTemplate) => {
    setEditingTemplate(template);
    setSubject(template.subject);
    setBody(template.body);
  };

  const handleSave = async () => {
    if (!editingTemplate) return;
    try {
      setIsSaving(true);
      await api.put(`/emails/${editingTemplate._id}`, { subject, body });
      toast.success("Email template updated successfully");
      setEditingTemplate(null);
      fetchTemplates(); // Refresh the list
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update template");
    } finally {
      setIsSaving(false);
    }
  };

  const handleGenerateAI = async () => {
    if (!editingTemplate) return;
    try {
      setIsGenerating(true);
      const res = await api.post(`/emails/${editingTemplate._id}/generate`);
      setSubject(res.data.data.subject);
      setBody(res.data.data.body);
      toast.success("AI draft generated successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to generate AI content");
    } finally {
      setIsGenerating(false);
    }
  };

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const STATIC_BASE_URL = API_BASE_URL.replace('/api', '');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Email Templates</h2>
          <p className="text-muted-foreground">Manage and edit your AI-generated pitch emails.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : templates.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No templates found</h3>
          <p className="text-muted-foreground">Create a Job Profile to automatically generate email templates.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {templates.map((template) => (
            <Card key={template._id} className="overflow-hidden">
              <CardHeader className="bg-muted/30">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-lg">{template.associatedRole}</CardTitle>
                      <Badge variant={template.isActive ? "default" : "secondary"}>
                        {template.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-1">{template.subject}</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(template)}>
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div 
                  className="p-6 text-sm text-muted-foreground prose dark:prose-invert max-w-none line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: template.body }} 
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] bg-background flex flex-col">
          <style>{`
            .quill-single-scroll .ql-container {
              height: auto !important;
            }
            .quill-single-scroll .ql-editor {
              min-height: 400px;
              overflow-y: hidden;
            }
          `}</style>
          <DialogHeader>
            <DialogTitle>Edit Email Template - {editingTemplate?.associatedRole}</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-2">
            {editingTemplate?.profileId?.resumeUrl && (
              <div className="bg-primary/5 border border-primary/20 rounded-md p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">Associated Resume</h4>
                    <p className="text-xs text-muted-foreground">View the resume this template was generated from.</p>
                  </div>
                </div>
                <a 
                  href={`${STATIC_BASE_URL}${editingTemplate.profileId.resumeUrl}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <Download className="h-4 w-4 mr-2" />
                  View Attachment
                </a>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="subject">Subject Line</Label>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={handleGenerateAI}
                  disabled={isGenerating}
                  className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20 dark:hover:bg-indigo-500/20"
                >
                  {isGenerating ? (
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-1.5" />
                  )}
                  {isGenerating ? "Generating..." : "Generate with AI"}
                </Button>
              </div>
              <Input 
                id="subject" 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)} 
                placeholder="Email Subject"
              />
            </div>
            <div className="space-y-2">
              <Label>Email Body</Label>
              <div className="rounded-md border bg-background overflow-hidden relative">
                <ReactQuill 
                  theme="snow" 
                  value={body} 
                  onChange={setBody}
                  className="quill-single-scroll"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setEditingTemplate(null)} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TemplateList;
