import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "@/api/axiosInstance";
import {
  Plus,
  Trash2,
  Edit,
  User,
  Search,
  Loader2,
  ExternalLink,
  FileX,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, type ColumnDef } from "@/components/ui/DataTable";
import {
  ConfirmDialog,
  type ConfirmDialogProps,
} from "@/components/ui/ConfirmDialog"; // Adjust your import path

import { ProfileForm } from "./ProfileForm";

// --- 1. Types ---
interface IJobProfile {
  _id: string;
  userId: string;
  resumeUrl: string;
  targetRoles: string;
  skills: string[];
  isActive: boolean;
  updatedAt: Date;
}

export default function Profile() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialogConfig, setDialogConfig] = useState<
    (ConfirmDialogProps & { itemId?: string }) | null
  >(null);
  const currentPage = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("size")) || 10;
  const currentQuery = searchParams.get("q") || "";

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<IJobProfile | null>(
    null,
  );
  const [data, setData] = useState<IJobProfile[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [searchInput, setSearchInput] = useState(currentQuery);

  const handleOpenAdd = () => {
    setEditingProfile(null); // Clear data for fresh form
    setIsFormOpen(true);
  };

  const handleOpenEdit = (profile: IJobProfile) => {
    setEditingProfile(profile);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (item: IJobProfile) => {
    setDialogConfig({
      isOpen: true,
      itemId: item._id,
      title: "Delete Profile",
      description: `Are you sure you want to delete the profile for User ${item.userId.split("_")[1]}? This action cannot be undone.`,
      confirmText: "Delete",
      variant: "destructive",
      onClose: () => setDialogConfig(null),
      onConfirm: () => executeDelete(item._id),
    });
  };

  const handleStatusClick = (item: IJobProfile) => {
    setDialogConfig({
      isOpen: true,
      itemId: item._id,
      title: "Change Status",
      description: `Are you sure you want to change the status for this profile?`,
      confirmText: "Update Status",
      variant: "default",
      onClose: () => setDialogConfig(null),
      onConfirm: () => executeStatusChange(item._id, item.isActive ?? true),
    });
  };

  const executeDelete = async (id: string) => {
    // Update state to show loading spinner in the modal
    setDialogConfig((prev) => (prev ? { ...prev, isLoading: true } : null));

    try {
      await api.delete(`/profiles/${id}`);

      // Refresh table and close modal
      fetchProfiles();
      setDialogConfig(null);
    } catch (error) {
      console.error("Failed to delete", error);
      setDialogConfig((prev) => (prev ? { ...prev, isLoading: false } : null));
    }
  };

  const executeStatusChange = async (id: string, currentStatus: boolean) => {
    setDialogConfig((prev) => (prev ? { ...prev, isLoading: true } : null));

    try {
      await api.patch(`/profiles/${id}`, { isActive: !currentStatus });

      fetchProfiles();
      setDialogConfig(null);
    } catch (error) {
      console.error("Failed to update status", error);
      setDialogConfig((prev) => (prev ? { ...prev, isLoading: false } : null));
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    fetchProfiles();
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== currentQuery) {
        setSearchParams((prev) => {
          if (searchInput) {
            prev.set("q", searchInput);
          } else {
            prev.delete("q");
          }
          prev.set("page", "1");
          return prev;
        });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput, currentQuery, setSearchParams]);

  const fetchProfiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/profiles");
      let profiles = response.data.data;
      if (currentQuery) {
        profiles = profiles.filter(
          (p: any) =>
            p.targetRoles.some((r: string) =>
              r.toLowerCase().includes(currentQuery.toLowerCase()),
            ) ||
            p.skills.some((s: string) =>
              s.toLowerCase().includes(currentQuery.toLowerCase()),
            ),
        );
      }

      // Parse dates since JSON doesn't keep Date objects
      profiles = profiles.map((p: any) => ({
        ...p,
        updatedAt: new Date(p.updatedAt),
      }));

      setData(profiles);
      setTotalItems(profiles.length);
    } catch (error) {
      console.error("Failed to fetch profiles:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, currentQuery]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + data.length;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setSearchParams((prev) => {
        prev.set("page", String(newPage));
        return prev;
      });
    }
  };

  const handleSizeChange = (newSize: string | null) => {
    if (!newSize) return;

    setSearchParams((prev) => {
      prev.set("size", newSize);
      prev.set("page", "1");
      return prev;
    });
  };

  const generatePageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  };

  const columns: ColumnDef<IJobProfile>[] = [
    {
      key: "action",
      header: "Actions",
      className: "text-center w-[120px]",
      render: (item) => (
        <div className="flex items-center justify-center space-x-1">
          <Button
            onClick={() => handleOpenEdit(item)}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-blue-500 hover:bg-blue-500/10"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => handleDeleteClick(item)}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-red-500 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => handleStatusClick(item)}
            variant="ghost"
            size="icon"
            className={`h-8 w-8 ${item.isActive ? "text-green-500 hover:bg-green-500/10" : "text-gray-500 hover:bg-gray-500/10"}`}
            title={item.isActive ? "Deactivate" : "Activate"}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <span
          className={`px-2 py-1 rounded-full text-[11px] font-semibold ${
            item.isActive
              ? "bg-green-500/10 text-green-500"
              : "bg-gray-500/10 text-gray-500"
          }`}
        >
          {item.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "targetRoles",
      header: "Roles",
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[11px] font-semibold">
            {item.targetRoles}
          </span>
        </div>
      ),
    },
    {
      key: "resumeUrl",
      header: "Resume",
      render: (item) => {
        if (!item.resumeUrl) {
          return (
            <div className="flex items-center justify-center space-x-1 text-muted-foreground/50 text-xs">
              <FileX className="h-4 w-4" />
              <span>No Resume</span>
            </div>
          );
        }

        const backendBaseUrl = import.meta.env.VITE_API_BASE_URL
          ? import.meta.env.VITE_API_BASE_URL.replace("/api", "")
          : "http://localhost:5000";
        const fullUrl = `${backendBaseUrl}${item.resumeUrl}`;

        return (
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center space-x-1.5 text-blue-500 hover:text-blue-600 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
          >
            <span>View PDF</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        );
      },
    },
    {
      key: "skills",
      header: "Skills",
      render: (item) => (
        <div className="flex flex-wrap gap-1">
          {item.skills.map((skill, idx) => (
            <span
              key={idx}
              className="bg-secondary text-secondary-foreground border border-border/50 px-2 py-0.5 rounded text-xs"
            >
              {skill}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "updatedAt",
      header: "Last Active",
      render: (item) => (
        <div className="flex flex-col text-sm text-muted-foreground">
          <span className="font-medium text-foreground/80">
            {item.updatedAt.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 rounded max-w-6xl mx-auto relative">
      <div className="w-full flex flex-col space-y-2 bg-card text-card-foreground p-4 rounded-xl border border-border/40 shadow-sm relative">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-xl">
            <div className="flex items-center space-x-2 bg-background border border-border px-4 py-2 rounded-full shadow-lg">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-sm font-medium">Fetching Data...</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pb-1">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Job Profile
            </h2>
          </div>
          <Button
            onClick={handleOpenAdd}
            className="bg-primary text-primary-foreground rounded  hover:bg-primary/90"
          >
            <Plus className="mr-1 h-4 w-4" /> Add New Profile
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-1 rounded-lg">
          <div className="text-sm text-muted-foreground font-medium pl-2">
            Showing{" "}
            <span className="text-foreground">
              {totalItems === 0 ? 0 : startIndex + 1}
            </span>{" "}
            to <span className="text-foreground">{endIndex}</span> of{" "}
            <span className="text-foreground">{totalItems}</span> entries
          </div>

          <div className="w-72 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search profiles..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="bg-background border-border/60 shadow-sm focus-visible:ring-primary/20 pl-9"
            />
          </div>
        </div>

        <DataTable data={data} columns={columns} startIndex={startIndex} />

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-3">
            <span className="text-sm font-medium text-muted-foreground">
              Rows per page
            </span>
            <Select value={String(pageSize)} onValueChange={handleSizeChange}>
              <SelectTrigger className="w-[75px] h-8 bg-background border-border/60">
                <SelectValue placeholder="10" />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 20, 50].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 border-border/60"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || totalItems === 0}
            >
              Prev
            </Button>
            {generatePageNumbers().map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "ghost"}
                size="sm"
                onClick={() => handlePageChange(page)}
                className={`h-8 w-8 p-0 font-medium ${currentPage === page ? "bg-primary text-primary-foreground shadow-sm" : ""}`}
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 border-border/60"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalItems === 0}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
      {isFormOpen && (
        <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <ProfileForm
            initialData={editingProfile}
            onSubmitSuccess={handleFormSuccess}
            onCancel={() => setIsFormOpen(false)}
          />
        </div>
      )}
      {dialogConfig && (
        <ConfirmDialog
          isOpen={dialogConfig.isOpen}
          title={dialogConfig.title}
          description={dialogConfig.description}
          confirmText={dialogConfig.confirmText}
          variant={dialogConfig.variant}
          isLoading={dialogConfig.isLoading}
          onClose={dialogConfig.onClose}
          onConfirm={dialogConfig.onConfirm}
        />
      )}
    </div>
  );
}
