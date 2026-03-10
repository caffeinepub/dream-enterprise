import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Download,
  FileCode2,
  Loader2,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  ExternalBlob,
  useCreateDieRecord,
  useDeleteDieRecord,
  useListDieRecords,
} from "../hooks/useQueries";
import type { DieRecord } from "../hooks/useQueries";

function formatDate(time: bigint) {
  return new Date(Number(time) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DieLibrary() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [jobNumber, setJobNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: dies = [], isLoading } = useListDieRecords();
  const create = useCreateDieRecord();
  const deleteDie = useDeleteDieRecord();

  const filtered = dies.filter(
    (d) =>
      search === "" ||
      d.jobNumber.toLowerCase().includes(search.toLowerCase()) ||
      d.fileName.toLowerCase().includes(search.toLowerCase()),
  );

  const handleUpload = async () => {
    if (!jobNumber.trim() || !selectedFile) {
      toast.error("Job number and file are required");
      return;
    }
    try {
      const bytes = new Uint8Array(await selectedFile.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
        setUploadProgress(pct),
      );
      const record: DieRecord = {
        jobNumber: jobNumber.trim(),
        fileName: selectedFile.name,
        notes: notes.trim(),
        blob,
        uploadedAt: BigInt(Date.now()) * 1_000_000n,
      };
      await create.mutateAsync(record);
      toast.success(`Die #${jobNumber} uploaded successfully`);
      setDialogOpen(false);
      setJobNumber("");
      setNotes("");
      setSelectedFile(null);
      setUploadProgress(0);
    } catch (e: any) {
      toast.error(`Upload failed: ${e?.message ?? "Unknown error"}`);
    }
  };

  const handleDelete = async (jobNum: string) => {
    try {
      await deleteDie.mutateAsync(jobNum);
      toast.success(`Die #${jobNum} deleted`);
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-ocid="dielibrary.search.input"
            placeholder="Search by job number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              data-ocid="dielibrary.upload.button"
              className="gap-1.5 shrink-0"
            >
              <Upload className="w-4 h-4" />
              Upload
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="font-display">
                Upload DXF File
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label>Job Number *</Label>
                <Input
                  placeholder="e.g. 3124"
                  value={jobNumber}
                  onChange={(e) => setJobNumber(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>DXF File *</Label>
                <button
                  type="button"
                  data-ocid="dielibrary.dropzone"
                  className="w-full border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary transition-colors"
                  onClick={() => fileRef.current?.click()}
                >
                  {selectedFile ? (
                    <div className="flex items-center gap-2 justify-center">
                      <FileCode2 className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        {selectedFile.name}
                      </span>
                    </div>
                  ) : (
                    <div className="text-muted-foreground">
                      <Upload className="w-6 h-6 mx-auto mb-1" />
                      <p className="text-sm">Click to select .dxf file</p>
                    </div>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".dxf"
                    className="hidden"
                    data-ocid="dielibrary.upload_button"
                    onChange={(e) =>
                      setSelectedFile(e.target.files?.[0] ?? null)
                    }
                  />
                </button>
              </div>
              <div className="space-y-1.5">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Additional notes about this die..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Uploading: {uploadProgress}%
                  </p>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
              <Button
                onClick={handleUpload}
                disabled={create.isPending}
                className="w-full"
              >
                {create.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>Upload DXF</>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <p className="text-xs text-muted-foreground">
        {filtered.length} die record{filtered.length !== 1 ? "s" : ""} found
      </p>

      {isLoading && (
        <div
          data-ocid="dielibrary.loading_state"
          className="flex items-center justify-center py-12 text-muted-foreground"
        >
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          <span className="text-sm">Loading die library...</span>
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div data-ocid="dielibrary.empty_state" className="text-center py-12">
          <FileCode2 className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">
            {search ? "No dies match your search" : "No die records yet"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {search
              ? "Try a different job number"
              : "Upload your first DXF file"}
          </p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((die, index) => (
          <Card
            key={die.jobNumber}
            data-ocid={`dielibrary.item.${index + 1}`}
            className="shadow-card border-border"
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge className="bg-primary text-primary-foreground text-xs font-mono">
                      #{die.jobNumber}
                    </Badge>
                    <FileCode2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">
                    {die.fileName}
                  </p>
                  {die.notes && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {die.notes}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Uploaded {formatDate(die.uploadedAt)}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <Button
                    data-ocid={`dielibrary.download.button.${index + 1}`}
                    size="sm"
                    variant="outline"
                    className="h-8 px-2.5 text-xs gap-1"
                    onClick={() => {
                      try {
                        const url = die.blob.getDirectURL();
                        window.open(url, "_blank");
                      } catch {
                        toast.error("Could not get download URL");
                      }
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    DXF
                  </Button>
                  <Button
                    data-ocid={`dielibrary.delete_button.${index + 1}`}
                    size="sm"
                    variant="ghost"
                    className="h-8 px-2.5 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(die.jobNumber)}
                    disabled={deleteDie.isPending}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
