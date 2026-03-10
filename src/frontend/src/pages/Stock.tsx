import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  MinusCircle,
  Package,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateStockItem,
  useDeleteStockItem,
  useListStockItems,
  useUpdateStockItem,
  useUpdateUsedStock,
} from "../hooks/useQueries";
import type { StockItem } from "../hooks/useQueries";

function RemainingBadge({
  remaining,
  total,
}: { remaining: number; total: number }) {
  const pct = total > 0 ? (remaining / total) * 100 : 0;
  let cls =
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300";
  if (remaining === 0)
    cls = "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
  else if (pct <= 20)
    cls =
      "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${cls}`}
    >
      {remaining}
    </span>
  );
}

export default function Stock() {
  const [addOpen, setAddOpen] = useState(false);
  const [useOpen, setUseOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [useAmount, setUseAmount] = useState("");
  const [matName, setMatName] = useState("");
  const [unit, setUnit] = useState("");
  const [qty, setQty] = useState("");
  const [editQty, setEditQty] = useState("");
  const [editUnit, setEditUnit] = useState("");

  const { data: items = [], isLoading } = useListStockItems();
  const createItem = useCreateStockItem();
  const updateItem = useUpdateStockItem();
  const deleteItem = useDeleteStockItem();
  const useStock = useUpdateUsedStock();

  const handleAdd = async () => {
    if (!matName.trim() || !unit.trim() || !qty) {
      toast.error("All fields required");
      return;
    }
    try {
      await createItem.mutateAsync({
        materialName: matName.trim(),
        unit: unit.trim(),
        quantityInStock: Number(qty),
        quantityUsed: 0,
      });
      toast.success(`${matName} added to stock`);
      setAddOpen(false);
      setMatName("");
      setUnit("");
      setQty("");
    } catch {
      toast.error("Failed to add material");
    }
  };

  const handleUseStock = async () => {
    if (!selectedItem || !useAmount || Number(useAmount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await useStock.mutateAsync({
        materialName: selectedItem.materialName,
        quantity: Number(useAmount),
      });
      toast.success(`${useAmount} ${selectedItem.unit} used`);
      setUseOpen(false);
      setUseAmount("");
      setSelectedItem(null);
    } catch {
      toast.error("Failed to update stock");
    }
  };

  const handleEdit = async () => {
    if (!selectedItem || !editQty) {
      toast.error("Enter valid quantity");
      return;
    }
    try {
      await updateItem.mutateAsync({
        ...selectedItem,
        unit: editUnit || selectedItem.unit,
        quantityInStock: Number(editQty),
      });
      toast.success("Stock updated");
      setEditOpen(false);
      setSelectedItem(null);
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleDelete = async (materialName: string) => {
    try {
      await deleteItem.mutateAsync(materialName);
      toast.success(`${materialName} removed`);
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display font-bold text-foreground">
            Stock Inventory
          </h2>
          <p className="text-xs text-muted-foreground">
            {items.length} materials tracked
          </p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button data-ocid="stock.add.button" size="sm" className="gap-1.5">
              <Plus className="w-4 h-4" /> Add Material
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] sm:max-w-[380px]">
            <DialogHeader>
              <DialogTitle className="font-display">Add Material</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label>Material Name *</Label>
                <Input
                  placeholder="e.g. Wooden Sheet"
                  value={matName}
                  onChange={(e) => setMatName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Unit *</Label>
                <Input
                  placeholder="e.g. Sheets, Rolls, Pieces"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Quantity in Stock *</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="500"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>
              <Button
                onClick={handleAdd}
                disabled={createItem.isPending}
                className="w-full"
              >
                {createItem.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Material"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && (
        <div
          data-ocid="stock.loading_state"
          className="flex items-center justify-center py-12 text-muted-foreground"
        >
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          <span className="text-sm">Loading inventory...</span>
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div data-ocid="stock.empty_state" className="text-center py-12">
          <Package className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">
            No materials in stock
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Add your first material
          </p>
        </div>
      )}

      <div className="space-y-3">
        {items.map((item, index) => {
          const remaining = item.quantityInStock - item.quantityUsed;
          const pct =
            item.quantityInStock > 0
              ? (remaining / item.quantityInStock) * 100
              : 0;
          return (
            <div
              key={item.materialName}
              data-ocid={`stock.item.${index + 1}`}
              className="bg-card border border-border rounded-xl p-4 shadow-card"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-sm text-foreground">
                    {item.materialName}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.unit}</p>
                </div>
                <RemainingBadge
                  remaining={remaining}
                  total={item.quantityInStock}
                />
              </div>
              <div className="mb-3">
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      remaining === 0
                        ? "bg-red-500"
                        : pct <= 20
                          ? "bg-orange-500"
                          : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.max(pct, 0)}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                <div className="bg-muted/50 rounded-lg py-1.5">
                  <p className="text-xs text-muted-foreground">In Stock</p>
                  <p className="font-semibold text-sm text-foreground">
                    {item.quantityInStock}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg py-1.5">
                  <p className="text-xs text-muted-foreground">Used</p>
                  <p className="font-semibold text-sm text-foreground">
                    {item.quantityUsed}
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg py-1.5">
                  <p className="text-xs text-muted-foreground">Remaining</p>
                  <p className="font-semibold text-sm text-foreground">
                    {remaining}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  data-ocid={`stock.use.button.${index + 1}`}
                  size="sm"
                  variant="outline"
                  className="flex-1 gap-1.5 text-xs h-8"
                  onClick={() => {
                    setSelectedItem(item);
                    setUseAmount("");
                    setUseOpen(true);
                  }}
                >
                  <MinusCircle className="w-3.5 h-3.5" /> Use Stock
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => {
                    setSelectedItem(item);
                    setEditQty(String(item.quantityInStock));
                    setEditUnit(item.unit);
                    setEditOpen(true);
                  }}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button
                  data-ocid={`stock.delete_button.${index + 1}`}
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(item.materialName)}
                  disabled={deleteItem.isPending}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={useOpen} onOpenChange={setUseOpen}>
        <DialogContent className="max-w-[90vw] sm:max-w-[340px]">
          <DialogHeader>
            <DialogTitle className="font-display">Use Stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Recording usage for:{" "}
              <span className="font-semibold text-foreground">
                {selectedItem?.materialName}
              </span>
            </p>
            <div className="space-y-1.5">
              <Label>Amount Used ({selectedItem?.unit}) *</Label>
              <Input
                type="number"
                min="1"
                placeholder="Enter quantity used"
                value={useAmount}
                onChange={(e) => setUseAmount(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setUseOpen(false)}
                data-ocid="stock.use.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleUseStock}
                disabled={useStock.isPending}
                className="flex-1"
                data-ocid="stock.use.confirm_button"
              >
                {useStock.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Confirm"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-[90vw] sm:max-w-[340px]">
          <DialogHeader>
            <DialogTitle className="font-display">
              Edit Stock: {selectedItem?.materialName}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label>Unit</Label>
              <Input
                value={editUnit}
                onChange={(e) => setEditUnit(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Quantity in Stock *</Label>
              <Input
                type="number"
                min="0"
                value={editQty}
                onChange={(e) => setEditQty(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setEditOpen(false)}
                data-ocid="stock.edit.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleEdit}
                disabled={updateItem.isPending}
                className="flex-1"
                data-ocid="stock.edit.save_button"
              >
                {updateItem.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
