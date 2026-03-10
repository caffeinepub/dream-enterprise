import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  MessageCircle,
  Plus,
  Printer,
  Receipt,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Status } from "../backend";
import {
  useCreateInvoice,
  useDeleteInvoice,
  useListInvoices,
} from "../hooks/useQueries";
import type { Invoice, LineItem } from "../hooks/useQueries";

const GST_RATE = 0.18;

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(
    amount,
  );
}

function formatDate(time: bigint) {
  return new Date(Number(time) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: Status }) {
  const map: Record<Status, string> = {
    [Status.draft]: "bg-muted text-muted-foreground",
    [Status.issued]:
      "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    [Status.paid]:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${map[status]}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

interface LineItemDraft {
  id: string;
  description: string;
  quantity: string;
  rate: string;
}

let lineItemCounter = 0;
function makeLineItem(): LineItemDraft {
  lineItemCounter += 1;
  return {
    id: String(lineItemCounter),
    description: "",
    quantity: "1",
    rate: "",
  };
}

function NewInvoiceForm({ onSaved }: { onSaved: () => void }) {
  const [customerName, setCustomerName] = useState("");
  const [jobNumber, setJobNumber] = useState("");
  const [status, setStatus] = useState<Status>(Status.draft);
  const [items, setItems] = useState<LineItemDraft[]>([makeLineItem()]);

  const create = useCreateInvoice();

  const updateItem = (
    id: string,
    field: keyof Omit<LineItemDraft, "id">,
    val: string,
  ) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: val } : it)),
    );
  };

  const addItem = () => setItems((prev) => [...prev, makeLineItem()]);
  const removeItem = (id: string) =>
    setItems((prev) => prev.filter((it) => it.id !== id));

  const lineItems: LineItem[] = items.map((it) => ({
    description: it.description,
    quantity: Number(it.quantity) || 0,
    rate: Number(it.rate) || 0,
  }));

  const subtotal = lineItems.reduce((s, li) => s + li.quantity * li.rate, 0);
  const gstAmount = subtotal * GST_RATE;
  const grandTotal = subtotal + gstAmount;

  const handleSave = async () => {
    if (!customerName.trim() || !jobNumber.trim()) {
      toast.error("Customer name and job number are required");
      return;
    }
    const invoice: Invoice = {
      customerName: customerName.trim(),
      jobNumber: jobNumber.trim(),
      status,
      lineItems,
      totalAmount: grandTotal,
      createdAt: BigInt(Date.now()) * 1_000_000n,
    };
    try {
      await create.mutateAsync(invoice);
      toast.success("Invoice saved successfully");
      setCustomerName("");
      setJobNumber("");
      setStatus(Status.draft);
      setItems([makeLineItem()]);
      onSaved();
    } catch {
      toast.error("Failed to save invoice");
    }
  };

  return (
    <div className="space-y-4">
      {/* Company Header for Print */}
      <div className="hidden print:flex items-center gap-3 mb-4 pb-3 border-b border-border">
        <img
          src="/assets/uploads/1772044985788-1.png"
          alt="Dream Enterprise Logo"
          className="w-12 h-12 object-contain"
        />
        <div>
          <h2 className="font-bold text-lg">Dream Enterprise</h2>
          <p className="text-xs text-muted-foreground">Manufacturing ERP</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5 col-span-2">
          <Label>Customer Name *</Label>
          <Input
            data-ocid="billing.customer_name.input"
            placeholder="e.g. Sharma Packaging Ltd."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Job Number *</Label>
          <Input
            data-ocid="billing.job_number.input"
            placeholder="e.g. 3124"
            value={jobNumber}
            onChange={(e) => setJobNumber(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
            <SelectTrigger data-ocid="billing.status.select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Status.draft}>Draft</SelectItem>
              <SelectItem value={Status.issued}>Issued</SelectItem>
              <SelectItem value={Status.paid}>Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Line Items</Label>
          <Button
            size="sm"
            variant="ghost"
            onClick={addItem}
            data-ocid="billing.add_row.button"
            className="h-7 text-xs gap-1 text-primary"
          >
            <Plus className="w-3.5 h-3.5" /> Add Row
          </Button>
        </div>
        {items.map((item) => (
          <div key={item.id} className="flex gap-1.5 items-start">
            <Input
              placeholder="Description"
              value={item.description}
              onChange={(e) =>
                updateItem(item.id, "description", e.target.value)
              }
              className="flex-1 min-w-0"
            />
            <Input
              placeholder="Qty"
              type="number"
              min="0"
              value={item.quantity}
              onChange={(e) => updateItem(item.id, "quantity", e.target.value)}
              className="w-16"
            />
            <Input
              placeholder="Rate ₹"
              type="number"
              min="0"
              value={item.rate}
              onChange={(e) => updateItem(item.id, "rate", e.target.value)}
              className="w-20"
            />
            {items.length > 1 && (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => removeItem(item.id)}
                className="h-9 w-9 text-destructive hover:bg-destructive/10 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="border border-border rounded-lg p-3 bg-muted/50 space-y-1">
        {lineItems.map((li) =>
          li.description && li.quantity > 0 && li.rate > 0 ? (
            <div key={li.description} className="flex justify-between text-sm">
              <span className="text-muted-foreground truncate max-w-[60%]">
                {li.description}
              </span>
              <span className="font-medium">
                ₹{formatINR(li.quantity * li.rate)}
              </span>
            </div>
          ) : null,
        )}
        {subtotal > 0 && (
          <>
            <div className="border-t border-border pt-2 mt-2 flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">GST (18%)</span>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                ₹{formatINR(gstAmount)}
              </span>
            </div>
          </>
        )}
        <div className="border-t border-border pt-2 mt-2 flex justify-between items-center">
          <span className="font-semibold text-foreground">Grand Total</span>
          <span className="font-display text-xl font-bold text-primary">
            ₹{formatINR(grandTotal)}
          </span>
        </div>
      </div>

      <Button
        data-ocid="billing.submit_button"
        onClick={handleSave}
        disabled={create.isPending}
        className="w-full"
      >
        {create.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          <>Save Invoice</>
        )}
      </Button>
    </div>
  );
}

export default function Billing() {
  const [activeTab, setActiveTab] = useState("list");
  const { data: invoices = [], isLoading } = useListInvoices();
  const deleteInvoice = useDeleteInvoice();

  const handleShare = (inv: Invoice) => {
    const subtotal = inv.totalAmount / (1 + GST_RATE);
    const gst = inv.totalAmount - subtotal;
    const text = `*Invoice from Dream Enterprise*%0ACustomer: ${inv.customerName}%0AJob #: ${inv.jobNumber}%0AStatus: ${inv.status}%0ASubtotal: \u20b9${formatINR(subtotal)}%0AGST (18%%): \u20b9${formatINR(gst)}%0ATotal: \u20b9${formatINR(inv.totalAmount)}%0ADate: ${formatDate(inv.createdAt)}`;
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  return (
    <div className="p-4 animate-fade-in">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full mb-4">
          <TabsTrigger
            data-ocid="billing.invoice_list.tab"
            value="list"
            className="flex-1"
          >
            Invoices ({invoices.length})
          </TabsTrigger>
          <TabsTrigger
            data-ocid="billing.new_invoice.tab"
            value="new"
            className="flex-1"
          >
            New Invoice
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-3 mt-0">
          {isLoading && (
            <div
              data-ocid="billing.loading_state"
              className="flex items-center justify-center py-12 text-muted-foreground"
            >
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              <span className="text-sm">Loading invoices...</span>
            </div>
          )}
          {!isLoading && invoices.length === 0 && (
            <div data-ocid="billing.empty_state" className="text-center py-12">
              <Receipt className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground font-medium">
                No invoices yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Create your first invoice
              </p>
            </div>
          )}
          {invoices.map((inv, index) => (
            <Card
              key={`${inv.jobNumber}-${Number(inv.createdAt)}`}
              data-ocid={`billing.item.${index + 1}`}
              className="shadow-card border-border"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {inv.customerName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Job #{inv.jobNumber} · {formatDate(inv.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
                <div className="mb-3">
                  <p className="font-display text-lg font-bold text-primary">
                    ₹{formatINR(inv.totalAmount)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    incl. 18% GST (₹
                    {formatINR(
                      inv.totalAmount - inv.totalAmount / (1 + GST_RATE),
                    )}
                    )
                  </p>
                </div>
                <div className="flex gap-2 border-t border-border pt-3">
                  <Button
                    data-ocid={`billing.print.button.${index + 1}`}
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1.5 text-xs h-8"
                    onClick={() => window.print()}
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </Button>
                  <Button
                    data-ocid={`billing.share.button.${index + 1}`}
                    size="sm"
                    variant="outline"
                    className="flex-1 gap-1.5 text-xs h-8 text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                    onClick={() => handleShare(inv)}
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </Button>
                  <Button
                    data-ocid={`billing.delete_button.${index + 1}`}
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                    onClick={async () => {
                      try {
                        await deleteInvoice.mutateAsync(inv.jobNumber);
                        toast.success("Invoice deleted");
                      } catch {
                        toast.error("Delete failed");
                      }
                    }}
                    disabled={deleteInvoice.isPending}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="new" className="mt-0">
          <NewInvoiceForm onSaved={() => setActiveTab("list")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
