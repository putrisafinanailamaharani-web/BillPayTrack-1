import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "id" | "es";

type Translations = {
  [key in Language]: {
    [key: string]: string;
  };
};

const translations: Translations = {
  en: {
    "app.name": "FlowCash",
    "nav.dashboard": "Dashboard",
    "nav.bills": "Bill Reminder",
    "nav.expenses": "Expense Tracker",
    "nav.lightMode": "Light Mode",
    "nav.darkMode": "Dark Mode",
    
    "dashboard.title": "Dashboard",
    "dashboard.subtitle": "Here's what's happening with your finance today.",
    "dashboard.billsMonth": "Bills This Month",
    "dashboard.paidSoFar": "paid so far",
    "dashboard.paidBills": "Paid Bills",
    "dashboard.billsCleared": "Bills cleared",
    "dashboard.weeklySpend": "Weekly Spend",
    "dashboard.today": "today",
    "dashboard.financialHealth": "Financial Health",
    "dashboard.spendingCategory": "Spending by Category",
    "dashboard.spendingCategorySub": "Where your money went this month.",
    "dashboard.dailyTrend": "Daily Trend",
    "dashboard.dailyTrendSub": "Daily spending activity.",

    "bills.title": "Bill Reminder",
    "bills.subtitle": "Manage your upcoming payments.",
    "bills.export": "Export",
    "bills.add": "Add Bill",
    "bills.edit": "Edit Bill",
    "bills.dialogDesc": "Enter the details for your bill payment.",
    "bills.name": "Bill Name",
    "bills.amount": "Amount",
    "bills.dueDate": "Due Date",
    "bills.category": "Category",
    "bills.save": "Save Changes",
    "bills.addBtn": "Add Bill",
    "bills.search": "Search bills...",
    "bills.filterStatus": "Filter by status",
    "bills.statusAll": "All Status",
    "bills.statusPaid": "Paid",
    "bills.statusUnpaid": "Unpaid",
    "bills.due": "Due",
    "bills.markPaid": "Mark Paid",
    "bills.markUnpaid": "Mark Unpaid",
    "bills.overdue": "Overdue by",
    "bills.dueToday": "Due Today",
    "bills.dueIn": "Due in",
    "bills.days": "days",

    "expenses.title": "Expense Tracker",
    "expenses.subtitle": "Log your daily spending habits.",
    "expenses.addTitle": "Add Expense",
    "expenses.date": "Date",
    "expenses.note": "Note (Optional)",
    "expenses.addBtn": "Add Expense",
    "expenses.recent": "Recent Transactions",
    "expenses.noExpenses": "No expenses recorded yet.",
    
    "cat.Housing": "Housing",
    "cat.Utilities": "Utilities",
    "cat.Subscriptions": "Subscriptions",
    "cat.Insurance": "Insurance",
    "cat.Credit Card": "Credit Card",
    "cat.Food": "Food",
    "cat.Transport": "Transport",
    "cat.Shopping": "Shopping",
    "cat.Bills": "Bills",
    "cat.Other": "Other",
    "cat.Custom": "Custom...",
  },
  id: {
    "app.name": "FlowCash",
    "nav.dashboard": "Dasbor",
    "nav.bills": "Pengingat Tagihan",
    "nav.expenses": "Catatan Pengeluaran",
    "nav.lightMode": "Mode Terang",
    "nav.darkMode": "Mode Gelap",
    
    "dashboard.title": "Dasbor",
    "dashboard.subtitle": "Inilah status keuangan Anda hari ini.",
    "dashboard.billsMonth": "Tagihan Bulan Ini",
    "dashboard.paidSoFar": "sudah dibayar",
    "dashboard.paidBills": "Tagihan Lunas",
    "dashboard.billsCleared": "Tagihan selesai",
    "dashboard.weeklySpend": "Pengeluaran Minggu Ini",
    "dashboard.today": "hari ini",
    "dashboard.financialHealth": "Kesehatan Keuangan",
    "dashboard.spendingCategory": "Pengeluaran per Kategori",
    "dashboard.spendingCategorySub": "Kemana uang Anda pergi bulan ini.",
    "dashboard.dailyTrend": "Tren Harian",
    "dashboard.dailyTrendSub": "Aktivitas pengeluaran harian.",

    "bills.title": "Pengingat Tagihan",
    "bills.subtitle": "Kelola pembayaran tagihan Anda.",
    "bills.export": "Ekspor",
    "bills.add": "Tambah Tagihan",
    "bills.edit": "Ubah Tagihan",
    "bills.dialogDesc": "Masukkan detail pembayaran tagihan Anda.",
    "bills.name": "Nama Tagihan",
    "bills.amount": "Jumlah",
    "bills.dueDate": "Jatuh Tempo",
    "bills.category": "Kategori",
    "bills.save": "Simpan Perubahan",
    "bills.addBtn": "Tambah",
    "bills.search": "Cari tagihan...",
    "bills.filterStatus": "Filter status",
    "bills.statusAll": "Semua",
    "bills.statusPaid": "Lunas",
    "bills.statusUnpaid": "Belum Lunas",
    "bills.due": "Jatuh Tempo",
    "bills.markPaid": "Tandai Lunas",
    "bills.markUnpaid": "Tandai Belum Lunas",
    "bills.overdue": "Telat",
    "bills.dueToday": "Jatuh Tempo Hari Ini",
    "bills.dueIn": "Jatuh Tempo dalam",
    "bills.days": "hari",

    "expenses.title": "Catatan Pengeluaran",
    "expenses.subtitle": "Catat kebiasaan belanja harian Anda.",
    "expenses.addTitle": "Tambah Pengeluaran",
    "expenses.date": "Tanggal",
    "expenses.note": "Catatan (Opsional)",
    "expenses.addBtn": "Simpan",
    "expenses.recent": "Transaksi Terkini",
    "expenses.noExpenses": "Belum ada pengeluaran tercatat.",

    "cat.Housing": "Rumah",
    "cat.Utilities": "Utilitas",
    "cat.Subscriptions": "Langganan",
    "cat.Insurance": "Asuransi",
    "cat.Credit Card": "Kartu Kredit",
    "cat.Food": "Makanan",
    "cat.Transport": "Transportasi",
    "cat.Shopping": "Belanja",
    "cat.Bills": "Tagihan",
    "cat.Other": "Lainnya",
    "cat.Custom": "Kustom...",
  },
  es: {
    "app.name": "FlowCash",
    "nav.dashboard": "Tablero",
    "nav.bills": "Recordatorio de Facturas",
    "nav.expenses": "Rastreador de Gastos",
    "nav.lightMode": "Modo Claro",
    "nav.darkMode": "Modo Oscuro",
    
    "dashboard.title": "Tablero",
    "dashboard.subtitle": "Aquí está lo que sucede con sus finanzas hoy.",
    "dashboard.billsMonth": "Facturas del Mes",
    "dashboard.paidSoFar": "pagado hasta ahora",
    "dashboard.paidBills": "Facturas Pagadas",
    "dashboard.billsCleared": "Facturas liquidadas",
    "dashboard.weeklySpend": "Gasto Semanal",
    "dashboard.today": "hoy",
    "dashboard.financialHealth": "Salud Financiera",
    "dashboard.spendingCategory": "Gasto por Categoría",
    "dashboard.spendingCategorySub": "A dónde fue su dinero este mes.",
    "dashboard.dailyTrend": "Tendencia Diaria",
    "dashboard.dailyTrendSub": "Actividad de gasto diaria.",

    "bills.title": "Recordatorio de Facturas",
    "bills.subtitle": "Gestione sus próximos pagos.",
    "bills.export": "Exportar",
    "bills.add": "Añadir Factura",
    "bills.edit": "Editar Factura",
    "bills.dialogDesc": "Ingrese los detalles de su pago.",
    "bills.name": "Nombre",
    "bills.amount": "Monto",
    "bills.dueDate": "Vencimiento",
    "bills.category": "Categoría",
    "bills.save": "Guardar Cambios",
    "bills.addBtn": "Añadir",
    "bills.search": "Buscar facturas...",
    "bills.filterStatus": "Filtrar por estado",
    "bills.statusAll": "Todos",
    "bills.statusPaid": "Pagado",
    "bills.statusUnpaid": "No Pagado",
    "bills.due": "Vence",
    "bills.markPaid": "Marcar Pagado",
    "bills.markUnpaid": "Marcar No Pagado",
    "bills.overdue": "Vencido por",
    "bills.dueToday": "Vence Hoy",
    "bills.dueIn": "Vence en",
    "bills.days": "días",

    "expenses.title": "Rastreador de Gastos",
    "expenses.subtitle": "Registre sus hábitos de gasto diarios.",
    "expenses.addTitle": "Añadir Gasto",
    "expenses.date": "Fecha",
    "expenses.note": "Nota (Opcional)",
    "expenses.addBtn": "Añadir Gasto",
    "expenses.recent": "Transacciones Recientes",
    "expenses.noExpenses": "No hay gastos registrados aún.",

    "cat.Housing": "Vivienda",
    "cat.Utilities": "Servicios",
    "cat.Subscriptions": "Suscripciones",
    "cat.Insurance": "Seguro",
    "cat.Credit Card": "Tarjeta de Crédito",
    "cat.Food": "Comida",
    "cat.Transport": "Transporte",
    "cat.Shopping": "Compras",
    "cat.Bills": "Facturas",
    "cat.Other": "Otros",
    "cat.Custom": "Personalizado...",
  }
};

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  formatCurrency: (amount: number) => string;
  currencySymbol: string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem("language") as Language) || "en";
  });

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  const formatCurrency = (amount: number) => {
    let locale = "en-US";
    let currency = "USD";

    if (language === "id") {
      locale = "id-ID";
      currency = "IDR";
    } else if (language === "es") {
      locale = "es-ES";
      currency = "EUR";
    }

    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const currencySymbol = language === "id" ? "Rp" : language === "es" ? "€" : "$";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, formatCurrency, currencySymbol }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
