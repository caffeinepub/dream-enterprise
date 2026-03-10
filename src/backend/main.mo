import Text "mo:core/Text";
import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";

actor {
  type Status = { #draft; #issued; #paid };

  type LineItem = {
    description : Text;
    quantity : Float;
    rate : Float;
  };

  type DieRecord = {
    jobNumber : Text;
    fileName : Text;
    blob : Storage.ExternalBlob;
    uploadedAt : Time.Time;
    notes : Text;
  };

  type Invoice = {
    customerName : Text;
    jobNumber : Text;
    lineItems : [LineItem];
    totalAmount : Float;
    createdAt : Time.Time;
    status : Status;
  };

  type StockItem = {
    materialName : Text;
    unit : Text;
    quantityInStock : Float;
    quantityUsed : Float;
  };

  type SalesRecord = {
    month : Nat;
    year : Nat;
    salesAmount : Float;
    profitAmount : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  module DieRecord {
    public func compare(a : DieRecord, b : DieRecord) : Order.Order {
      Text.compare(a.jobNumber, b.jobNumber);
    };
  };

  module Invoice {
    public func compare(a : Invoice, b : Invoice) : Order.Order {
      switch (Text.compare(a.customerName, b.customerName)) {
        case (#equal) { Float.compare(a.totalAmount, b.totalAmount) };
	      case (order) { order };
      };
    };

    public func compareByJobNumber(a : Invoice, b : Invoice) : Order.Order {
      Text.compare(a.jobNumber, b.jobNumber);
    };
  };

  module StockItem {
    public func compare(a : StockItem, b : StockItem) : Order.Order {
      Text.compare(a.materialName, b.materialName);
    };
  };

  module SalesRecord {
    public func compare(a : SalesRecord, b : SalesRecord) : Order.Order {
      Nat.compare(a.year, b.year);
    };
  };

  let dieRecordsMap = Map.empty<Text, DieRecord>();
  let invoicesMap = Map.empty<Text, Invoice>();
  let stockItemsMap = Map.empty<Text, StockItem>();
  let salesRecordsMap = Map.empty<Text, SalesRecord>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinStorage();
  include MixinAuthorization(accessControlState);

  // User Profile Operations
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // DieRecord Operations
  public shared ({ caller }) func createDieRecord(record : DieRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create die records");
    };
    if (dieRecordsMap.containsKey(record.jobNumber)) {
      Runtime.trap("Die Record already exists for this job number");
    };
    dieRecordsMap.add(record.jobNumber, record);
  };

  public shared ({ caller }) func updateDieRecord(record : DieRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update die records");
    };
    switch (dieRecordsMap.get(record.jobNumber)) {
      case (null) { Runtime.trap("Die Record not found") };
      case (?_) {
        dieRecordsMap.add(record.jobNumber, record);
      };
    };
  };

  public shared ({ caller }) func deleteDieRecord(jobNumber : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete die records");
    };
    switch (dieRecordsMap.get(jobNumber)) {
      case (null) { Runtime.trap("Die Record not found") };
      case (?_) {
        dieRecordsMap.remove(jobNumber);
      };
    };
  };

  public query ({ caller }) func getDieRecordByJobNumber(jobNumber : Text) : async DieRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view die records");
    };
    switch (dieRecordsMap.get(jobNumber)) {
      case (null) { Runtime.trap("Die Record not found") };
      case (?record) { record };
    };
  };

  public query ({ caller }) func listAllDieRecords() : async [DieRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view die records");
    };
    dieRecordsMap.values().toArray().sort();
  };

  // Invoice Operations

  public shared ({ caller }) func createInvoice(invoice : Invoice) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create invoices");
    };
    if (invoicesMap.containsKey(invoice.jobNumber)) {
      Runtime.trap("Invoice already exists for this job number");
    };
    invoicesMap.add(invoice.jobNumber, invoice);
  };

  public shared ({ caller }) func updateInvoice(invoice : Invoice) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update invoices");
    };
    switch (invoicesMap.get(invoice.jobNumber)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?_) {
        invoicesMap.add(invoice.jobNumber, invoice);
      };
    };
  };

  public shared ({ caller }) func deleteInvoice(jobNumber : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete invoices");
    };
    switch (invoicesMap.get(jobNumber)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?_) {
        invoicesMap.remove(jobNumber);
      };
    };
  };

  public query ({ caller }) func getInvoiceById(jobNumber : Text) : async Invoice {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };
    switch (invoicesMap.get(jobNumber)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?invoice) { invoice };
    };
  };

  public query ({ caller }) func listAllInvoices() : async [Invoice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };
    invoicesMap.values().toArray().sort();
  };

  public query ({ caller }) func listInvoicesByJobNumber(jobNumber : Text) : async [Invoice] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view invoices");
    };
    let filtered = invoicesMap.values().filter(
      func(invoice) {
        invoice.jobNumber == jobNumber;
      }
    );
    filtered.toArray();
  };

  // StockItem Operations

  public shared ({ caller }) func createStockItem(item : StockItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create stock items");
    };
    if (stockItemsMap.containsKey(item.materialName)) {
      Runtime.trap("Stock item already exists for this material");
    };
    stockItemsMap.add(item.materialName, item);
  };

  public shared ({ caller }) func updateStockItem(item : StockItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update stock items");
    };
    switch (stockItemsMap.get(item.materialName)) {
      case (null) { Runtime.trap("Stock item not found") };
      case (?_) {
        stockItemsMap.add(item.materialName, item);
      };
    };
  };

  public shared ({ caller }) func deleteStockItem(materialName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete stock items");
    };
    switch (stockItemsMap.get(materialName)) {
      case (null) { Runtime.trap("Stock item not found") };
      case (?_) {
        stockItemsMap.remove(materialName);
      };
    };
  };

  public shared ({ caller }) func updateUsedStock(materialName : Text, quantity : Float) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update used stock");
    };
    switch (stockItemsMap.get(materialName)) {
      case (null) { Runtime.trap("Stock item not found") };
      case (?item) {
        let updated = {
          item with
          quantityUsed = item.quantityUsed + quantity;
        };
        stockItemsMap.add(materialName, updated);
      };
    };
  };

  public query ({ caller }) func getStockItemById(materialName : Text) : async StockItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stock items");
    };
    switch (stockItemsMap.get(materialName)) {
      case (null) { Runtime.trap("Stock item not found") };
      case (?item) { item };
    };
  };

  public query ({ caller }) func listAllStockItems() : async [StockItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stock items");
    };
    stockItemsMap.values().toArray().sort();
  };

  // SalesRecord Operations

  public shared ({ caller }) func upsertSalesRecord(record : SalesRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create sales records");
    };
    let key = record.year.toText() # "-" # record.month.toText();
    salesRecordsMap.add(key, record);
  };

  public query ({ caller }) func getSalesRecordByMonthYear(year : Nat, month : Nat) : async SalesRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sales records");
    };
    let key = year.toText() # "-" # month.toText();
    switch (salesRecordsMap.get(key)) {
      case (null) { Runtime.trap("Sales record not found") };
      case (?record) { record };
    };
  };
};
