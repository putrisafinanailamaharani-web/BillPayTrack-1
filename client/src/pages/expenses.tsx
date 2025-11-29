import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, parseISO } from "date-fns";
import { Plus, Trash2, ShoppingBag, Coffee, Car, Receipt, Zap } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/lib/i18n";

const expenseSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  date: z.string().min(1, "Date is required"),
  note: z.string().optional(),
});

const CATEGORIES = [
  { name: "Food", icon: Coffee, color: "text-orange-500 bg-orange-100" },
  { name: "Transport", icon: Car, color: "text-blue-500 bg-blue-100" },
  { name: "Shopping", icon: ShoppingBag, color: "text-purple-500 bg-purple-100" },
  { name: "Bills", icon: Receipt, color: "text-red-500 bg-red-100" },
  { name: "Utilities", icon: Zap, color: "text-yellow-500 bg-yellow-100" },
  { name: "Other", icon: Receipt, color: "text-gray-500 bg-gray-100" },
];

export default function Expenses() {
  const { expenses, addExpense, deleteExpense } = useStore();
  const { t, formatCurrency, currencySymbol } = useLanguage();
  const [customCategory, setCustomCategory] = useState("");

  const form = useForm<z.infer<typeof expenseSchema>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: 0,
      category: "Food",
      date: format(new Date(), "yyyy-MM-dd"),
      note: "",
    },
  });

  const onSubmit = (data: z.infer<typeof expenseSchema>) => {
    addExpense({ ...data, note: data.note || "" });
    form.reset({
        amount: 0,
        category: data.category, // Keep last used category
        date: format(new Date(), "yyyy-MM-dd"),
        note: "",
    });
  };

  const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getCategoryIcon = (catName: string) => {
    const cat = CATEGORIES.find(c => c.name === catName);
    const Icon = cat ? cat.icon : Receipt;
    const colorClass = cat ? cat.color : "text-gray-500 bg-gray-100";
    return (
      <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", colorClass)}>
        <Icon className="w-5 h-5" />
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">{t("expenses.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("expenses.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Expense Form */}
        <Card className="lg:col-span-1 h-fit glass sticky top-8">
          <CardHeader>
            <CardTitle>{t("expenses.addTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">{t("bills.amount")}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{currencySymbol}</span>
                  <Input 
                    type="number" 
                    step="0.01" 
                    placeholder="0.00" 
                    className="pl-8 text-lg font-medium"
                    {...form.register("amount")} 
                  />
                </div>
                {form.formState.errors.amount && <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>}
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">{t("bills.category")}</label>
                <Select onValueChange={(val) => form.setValue("category", val)} defaultValue={form.getValues("category")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                        <SelectItem key={cat.name} value={cat.name}>{t(`cat.${cat.name}`)}</SelectItem>
                    ))}
                    <SelectItem value="Custom">{t("cat.Custom")}</SelectItem>
                  </SelectContent>
                </Select>
                {/* Simple custom category handler if needed, for now sticking to presets + "Custom" placeholder logic would need state */}
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">{t("expenses.date")}</label>
                <Input type="date" {...form.register("date")} />
                 {form.formState.errors.date && <p className="text-xs text-destructive">{form.formState.errors.date.message}</p>}
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">{t("expenses.note")}</label>
                <Input placeholder="Lunch, Uber, etc." {...form.register("note")} />
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 mt-2">
                <Plus className="w-4 h-4 mr-2" /> {t("expenses.addBtn")}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Expense List */}
        <Card className="lg:col-span-2 glass min-h-[500px] flex flex-col">
          <CardHeader>
            <CardTitle>{t("expenses.recent")}</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-[600px] px-6">
              <div className="space-y-4 pb-6">
                {sortedExpenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-4 rounded-xl bg-card/50 border border-border/50 hover:bg-card transition-colors group">
                    <div className="flex items-center gap-4">
                      {getCategoryIcon(expense.category)}
                      <div>
                        <p className="font-medium text-foreground">{t(`cat.${expense.category}`) || expense.category}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          {format(parseISO(expense.date), "MMM dd, yyyy")}
                          {expense.note && <span className="text-xs bg-muted px-2 py-0.5 rounded-full">{expense.note}</span>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-lg">-{formatCurrency(expense.amount)}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                        onClick={() => deleteExpense(expense.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {sortedExpenses.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                        {t("expenses.noExpenses")}
                    </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
