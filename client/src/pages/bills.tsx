import { useStore, Bill } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, parseISO, differenceInDays, isPast, isToday } from "date-fns";
import { Plus, Search, Trash2, Edit, Filter, Download } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useLanguage } from "@/lib/i18n";

const billSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  dueDate: z.string().min(1, "Due date is required"),
  category: z.string().min(1, "Category is required"),
});

export default function Bills() {
  const { bills, addBill, deleteBill, toggleBillStatus, editBill } = useStore();
  const { t, formatCurrency } = useLanguage();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "paid" | "unpaid">("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);

  const form = useForm<z.infer<typeof billSchema>>({
    resolver: zodResolver(billSchema),
    defaultValues: {
      name: "",
      amount: 0,
      dueDate: format(new Date(), "yyyy-MM-dd"),
      category: "Utilities",
    },
  });

  const onSubmit = (data: z.infer<typeof billSchema>) => {
    if (editingBill) {
      editBill(editingBill.id, { ...data, status: editingBill.status });
      setEditingBill(null);
    } else {
      addBill({ ...data, status: "unpaid" });
    }
    setIsAddOpen(false);
    form.reset();
  };

  const openEdit = (bill: Bill) => {
    setEditingBill(bill);
    form.reset({
      name: bill.name,
      amount: bill.amount,
      dueDate: bill.dueDate,
      category: bill.category,
    });
    setIsAddOpen(true);
  };

  const filteredBills = bills
    .filter((bill) => bill.name.toLowerCase().includes(search.toLowerCase()))
    .filter((bill) => (statusFilter === "all" ? true : bill.status === statusFilter))
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const getStatusColor = (bill: Bill) => {
    if (bill.status === "paid") return "bg-secondary text-secondary-foreground border-secondary";
    
    const daysLeft = differenceInDays(parseISO(bill.dueDate), new Date());
    
    if (isPast(parseISO(bill.dueDate)) && !isToday(parseISO(bill.dueDate))) return "bg-destructive text-destructive-foreground border-destructive"; // Overdue
    if (isToday(parseISO(bill.dueDate))) return "bg-destructive text-destructive-foreground border-destructive"; // Due today
    if (daysLeft <= 5) return "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-200"; // Warning
    
    return "bg-muted text-muted-foreground border-border"; // Safe
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Bill Report", 14, 10);
    
    const tableData = filteredBills.map(b => [
      b.name, 
      formatCurrency(b.amount),
      format(parseISO(b.dueDate), "MMM dd, yyyy"), 
      b.status
    ]);

    autoTable(doc, {
      head: [["Name", "Amount", "Due Date", "Status"]],
      body: tableData,
      startY: 20,
    });

    doc.save("bills-report.pdf");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">{t("bills.title")}</h1>
          <p className="text-muted-foreground mt-1">{t("bills.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportPDF} className="gap-2">
             <Download className="w-4 h-4" /> {t("bills.export")}
          </Button>
          <Dialog open={isAddOpen} onOpenChange={(open) => {
            setIsAddOpen(open);
            if (!open) {
              setEditingBill(null);
              form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105">
                <Plus className="w-4 h-4" /> {t("bills.add")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingBill ? t("bills.edit") : t("bills.add")}</DialogTitle>
                <DialogDescription>
                  {t("bills.dialogDesc")}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">{t("bills.name")}</label>
                  <Input placeholder="e.g. Rent, Netflix" {...form.register("name")} />
                  {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">{t("bills.amount")}</label>
                    <Input type="number" step="0.01" placeholder="0.00" {...form.register("amount")} />
                    {form.formState.errors.amount && <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>}
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">{t("bills.dueDate")}</label>
                    <Input type="date" {...form.register("dueDate")} />
                    {form.formState.errors.dueDate && <p className="text-xs text-destructive">{form.formState.errors.dueDate.message}</p>}
                  </div>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-medium">{t("bills.category")}</label>
                   <Select onValueChange={(val) => form.setValue("category", val)} defaultValue={form.getValues("category")}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Housing">{t("cat.Housing")}</SelectItem>
                      <SelectItem value="Utilities">{t("cat.Utilities")}</SelectItem>
                      <SelectItem value="Subscriptions">{t("cat.Subscriptions")}</SelectItem>
                      <SelectItem value="Insurance">{t("cat.Insurance")}</SelectItem>
                      <SelectItem value="Credit Card">{t("cat.Credit Card")}</SelectItem>
                      <SelectItem value="Other">{t("cat.Other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <DialogFooter>
                  <Button type="submit">{editingBill ? t("bills.save") : t("bills.addBtn")}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card/50 p-4 rounded-xl border border-border/50">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder={t("bills.search")} 
            className="pl-9 bg-background" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={(val: any) => setStatusFilter(val)}>
            <SelectTrigger className="w-full sm:w-[150px] bg-background">
              <SelectValue placeholder={t("bills.filterStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("bills.statusAll")}</SelectItem>
              <SelectItem value="paid">{t("bills.statusPaid")}</SelectItem>
              <SelectItem value="unpaid">{t("bills.statusUnpaid")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredBills.map((bill) => {
           const statusColor = getStatusColor(bill);
           const daysLeft = differenceInDays(parseISO(bill.dueDate), new Date());
           let statusText = bill.status === 'paid' ? t("bills.statusPaid") : (daysLeft < 0 ? `${t("bills.overdue")} ${Math.abs(daysLeft)} ${t("bills.days")}` : (daysLeft === 0 ? t("bills.dueToday") : `${t("bills.dueIn")} ${daysLeft} ${t("bills.days")}`));

           return (
            <Card key={bill.id} className="group relative overflow-hidden transition-all hover:shadow-md border-l-4 border-l-transparent hover:border-l-primary">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <h3 className="font-heading font-semibold text-lg">{bill.name}</h3>
                    <p className="text-sm text-muted-foreground">{t(`cat.${bill.category}`) || bill.category}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xl">{formatCurrency(bill.amount)}</div>
                    <div className={cn("text-xs font-medium px-2 py-1 rounded-full inline-block mt-1 border", statusColor)}>
                      {statusText}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-dashed border-border">
                  <div className="text-sm text-muted-foreground">
                    {t("bills.due")}: <span className="font-medium text-foreground">{format(parseISO(bill.dueDate), "MMM dd, yyyy")}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-primary"
                      onClick={() => openEdit(bill)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteBill(bill.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant={bill.status === 'paid' ? "secondary" : "default"}
                      className="h-8 text-xs"
                      onClick={() => toggleBillStatus(bill.id)}
                    >
                      {bill.status === 'paid' ? t("bills.markUnpaid") : t("bills.markPaid")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filteredBills.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No bills found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}
