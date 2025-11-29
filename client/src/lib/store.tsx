import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { format } from "date-fns";

export type Bill = {
  id: string;
  name: string;
  amount: number;
  dueDate: string; // ISO date string
  status: "paid" | "unpaid";
  category: string;
};

export type Expense = {
  id: string;
  category: string;
  amount: number;
  date: string; // ISO date string
  note: string;
};

type StoreContextType = {
  bills: Bill[];
  expenses: Expense[];
  addBill: (bill: Omit<Bill, "id">) => void;
  editBill: (id: string, bill: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  toggleBillStatus: (id: string) => void;
  addExpense: (expense: Omit<Expense, "id">) => void;
  deleteExpense: (id: string) => void;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const MOCK_BILLS: Bill[] = [
  { id: "1", name: "Rent", amount: 1200, dueDate: format(new Date(), "yyyy-MM-01"), status: "unpaid", category: "Housing" },
  { id: "2", name: "Electricity", amount: 150, dueDate: format(new Date(), "yyyy-MM-15"), status: "paid", category: "Utilities" },
  { id: "3", name: "Internet", amount: 60, dueDate: format(new Date(), "yyyy-MM-20"), status: "unpaid", category: "Utilities" },
  { id: "4", name: "Netflix", amount: 15, dueDate: format(new Date(), "yyyy-MM-25"), status: "unpaid", category: "Subscriptions" },
];

const MOCK_EXPENSES: Expense[] = [
  { id: "1", category: "Food", amount: 15, date: format(new Date(), "yyyy-MM-dd"), note: "Lunch" },
  { id: "2", category: "Transport", amount: 25, date: format(new Date(), "yyyy-MM-dd"), note: "Uber" },
  { id: "3", category: "Shopping", amount: 120, date: format(new Date(Date.now() - 86400000), "yyyy-MM-dd"), note: "Groceries" },
];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [bills, setBills] = useState<Bill[]>(() => {
    const saved = localStorage.getItem("bills");
    return saved ? JSON.parse(saved) : MOCK_BILLS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem("expenses");
    return saved ? JSON.parse(saved) : MOCK_EXPENSES;
  });

  useEffect(() => {
    localStorage.setItem("bills", JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const addBill = (bill: Omit<Bill, "id">) => {
    const newBill = { ...bill, id: crypto.randomUUID() };
    setBills((prev) => [...prev, newBill]);
  };

  const editBill = (id: string, updates: Partial<Bill>) => {
    setBills((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  };

  const deleteBill = (id: string) => {
    setBills((prev) => prev.filter((b) => b.id !== id));
  };

  const toggleBillStatus = (id: string) => {
    setBills((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status: b.status === "paid" ? "unpaid" : "paid" } : b
      )
    );
  };

  const addExpense = (expense: Omit<Expense, "id">) => {
    const newExpense = { ...expense, id: crypto.randomUUID() };
    setExpenses((prev) => [...prev, newExpense]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <StoreContext.Provider
      value={{
        bills,
        expenses,
        addBill,
        editBill,
        deleteBill,
        toggleBillStatus,
        addExpense,
        deleteExpense,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
