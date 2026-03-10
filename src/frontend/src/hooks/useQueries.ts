import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalBlob } from "../backend";
import type {
  DieRecord,
  Invoice,
  LineItem,
  SalesRecord,
  StockItem,
} from "../backend";
import { useActor } from "./useActor";

export { ExternalBlob };
export type { DieRecord, Invoice, LineItem, SalesRecord, StockItem };

export function useListDieRecords() {
  const { actor, isFetching } = useActor();
  return useQuery<DieRecord[]>({
    queryKey: ["dieRecords"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllDieRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateDieRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (record: DieRecord) => {
      if (!actor) throw new Error("No actor");
      return actor.createDieRecord(record);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dieRecords"] }),
  });
}

export function useDeleteDieRecord() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobNumber: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteDieRecord(jobNumber);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dieRecords"] }),
  });
}

export function useListInvoices() {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllInvoices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (invoice: Invoice) => {
      if (!actor) throw new Error("No actor");
      return actor.createInvoice(invoice);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useDeleteInvoice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobNumber: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteInvoice(jobNumber);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useUpdateInvoice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (invoice: Invoice) => {
      if (!actor) throw new Error("No actor");
      return actor.updateInvoice(invoice);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useListStockItems() {
  const { actor, isFetching } = useActor();
  return useQuery<StockItem[]>({
    queryKey: ["stockItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllStockItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateStockItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: StockItem) => {
      if (!actor) throw new Error("No actor");
      return actor.createStockItem(item);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stockItems"] }),
  });
}

export function useUpdateStockItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (item: StockItem) => {
      if (!actor) throw new Error("No actor");
      return actor.updateStockItem(item);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stockItems"] }),
  });
}

export function useDeleteStockItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (materialName: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteStockItem(materialName);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stockItems"] }),
  });
}

export function useUpdateUsedStock() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      materialName,
      quantity,
    }: { materialName: string; quantity: number }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateUsedStock(materialName, quantity);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["stockItems"] }),
  });
}

export function useSalesRecords(months = 12) {
  const { actor, isFetching } = useActor();
  return useQuery<SalesRecord[]>({
    queryKey: ["salesRecords", months],
    queryFn: async () => {
      if (!actor) return [];
      const now = new Date();
      const records = await Promise.all(
        Array.from({ length: months }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          return actor
            .getSalesRecordByMonthYear(
              BigInt(d.getFullYear()),
              BigInt(d.getMonth() + 1),
            )
            .catch(() => null);
        }),
      );
      return records.filter((r): r is SalesRecord => r !== null);
    },
    enabled: !!actor && !isFetching,
  });
}
