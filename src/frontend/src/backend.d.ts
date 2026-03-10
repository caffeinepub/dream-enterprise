import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Invoice {
    customerName: string;
    status: Status;
    lineItems: Array<LineItem>;
    createdAt: Time;
    totalAmount: number;
    jobNumber: string;
}
export interface DieRecord {
    blob: ExternalBlob;
    fileName: string;
    notes: string;
    jobNumber: string;
    uploadedAt: Time;
}
export interface StockItem {
    quantityInStock: number;
    unit: string;
    quantityUsed: number;
    materialName: string;
}
export type Time = bigint;
export interface LineItem {
    rate: number;
    description: string;
    quantity: number;
}
export interface SalesRecord {
    salesAmount: number;
    month: bigint;
    year: bigint;
    profitAmount: number;
}
export interface UserProfile {
    name: string;
}
export enum Status {
    paid = "paid",
    issued = "issued",
    draft = "draft"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createDieRecord(record: DieRecord): Promise<void>;
    createInvoice(invoice: Invoice): Promise<void>;
    createStockItem(item: StockItem): Promise<void>;
    deleteDieRecord(jobNumber: string): Promise<void>;
    deleteInvoice(jobNumber: string): Promise<void>;
    deleteStockItem(materialName: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDieRecordByJobNumber(jobNumber: string): Promise<DieRecord>;
    getInvoiceById(jobNumber: string): Promise<Invoice>;
    getSalesRecordByMonthYear(year: bigint, month: bigint): Promise<SalesRecord>;
    getStockItemById(materialName: string): Promise<StockItem>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllDieRecords(): Promise<Array<DieRecord>>;
    listAllInvoices(): Promise<Array<Invoice>>;
    listAllStockItems(): Promise<Array<StockItem>>;
    listInvoicesByJobNumber(jobNumber: string): Promise<Array<Invoice>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDieRecord(record: DieRecord): Promise<void>;
    updateInvoice(invoice: Invoice): Promise<void>;
    updateStockItem(item: StockItem): Promise<void>;
    updateUsedStock(materialName: string, quantity: number): Promise<void>;
    upsertSalesRecord(record: SalesRecord): Promise<void>;
}
