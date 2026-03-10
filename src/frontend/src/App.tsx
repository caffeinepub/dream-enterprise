import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  FolderOpen,
  LayoutDashboard,
  Moon,
  Package,
  Receipt,
  Sun,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useActor } from "./hooks/useActor";
import Billing from "./pages/Billing";
import Dashboard from "./pages/Dashboard";
import DieLibrary from "./pages/DieLibrary";
import Stock from "./pages/Stock";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 2 } },
});

type Tab = "dashboard" | "dielibrary" | "billing" | "stock";

const TABS: { id: Tab; label: string; Icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "dielibrary", label: "Die Library", Icon: FolderOpen },
  { id: "billing", label: "Billing", Icon: Receipt },
  { id: "stock", label: "Stock", Icon: Package },
];

function AppInner() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("diemaster_theme");
    return (saved as "light" | "dark") || "light";
  });
  const { actor } = useActor();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("diemaster_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!actor) return;
    const seeded = localStorage.getItem("diemaster_seeded");
    if (seeded) return;

    const seed = async () => {
      try {
        const now = new Date();
        const salesData = Array.from({ length: 12 }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const base = 80000 + Math.floor(Math.random() * 100000);
          const profit = Math.floor(base * (0.18 + Math.random() * 0.12));
          return {
            year: BigInt(d.getFullYear()),
            month: BigInt(d.getMonth() + 1),
            salesAmount: base,
            profitAmount: profit,
          };
        });

        const stockItems = [
          {
            materialName: "Wooden Sheet",
            unit: "Sheets",
            quantityInStock: 500,
            quantityUsed: 145,
          },
          {
            materialName: "Steel Rule",
            unit: "Pieces",
            quantityInStock: 200,
            quantityUsed: 78,
          },
          {
            materialName: "Foam Padding",
            unit: "Rolls",
            quantityInStock: 300,
            quantityUsed: 112,
          },
        ];

        await Promise.all([
          ...salesData.map((r) => actor.upsertSalesRecord(r)),
          ...stockItems.map((s) => actor.createStockItem(s)),
        ]);

        localStorage.setItem("diemaster_seeded", "true");
        queryClient.invalidateQueries();
      } catch (e) {
        console.error("Seed error:", e);
      }
    };
    seed();
  }, [actor]);

  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="no-print sticky top-0 z-40 bg-card border-b border-border shadow-xs">
        <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/uploads/1772044985788-1.png"
              alt="Dream Enterprise Logo"
              className="w-9 h-9 object-contain rounded-md"
            />
            <div>
              <h1 className="font-display text-base font-bold text-foreground leading-none">
                Dream Enterprise
              </h1>
              <p className="text-[10px] text-muted-foreground leading-none mt-0.5">
                Manufacturing ERP
              </p>
            </div>
          </div>
          <button
            type="button"
            data-ocid="theme.toggle"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[480px] mx-auto w-full pb-20 overflow-y-auto">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "dielibrary" && <DieLibrary />}
        {activeTab === "billing" && <Billing />}
        {activeTab === "stock" && <Stock />}
      </main>

      <nav className="no-print fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border">
        <div className="max-w-[480px] mx-auto flex">
          {TABS.map(({ id, label, Icon }) => (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.tab`}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-colors relative ${
                activeTab === id
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
              {activeTab === id && (
                <span className="absolute bottom-0 w-8 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          ))}
        </div>
      </nav>

      <Toaster richColors position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
