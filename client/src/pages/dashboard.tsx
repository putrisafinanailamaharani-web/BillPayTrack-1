import { useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, isSameMonth, isSameWeek, parseISO, isToday } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { ArrowUpRight, CheckCircle2, AlertCircle, TrendingUp, Wallet } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/lib/i18n";

export default function Dashboard() {
  const { bills, expenses } = useStore();
  const { t, formatCurrency } = useLanguage();

  // Calculations
  const now = new Date();
  
  const currentMonthBills = bills.filter(b => isSameMonth(parseISO(b.dueDate), now));
  const totalBillsAmount = currentMonthBills.reduce((acc, b) => acc + b.amount, 0);
  const paidBillsAmount = currentMonthBills.filter(b => b.status === 'paid').reduce((acc, b) => acc + b.amount, 0);
  
  const currentWeekExpenses = expenses.filter(e => isSameWeek(parseISO(e.date), now));
  const totalWeeklyExpenses = currentWeekExpenses.reduce((acc, e) => acc + e.amount, 0);
  
  const todayExpenses = expenses.filter(e => isToday(parseISO(e.date)));
  const totalTodayExpenses = todayExpenses.reduce((acc, e) => acc + e.amount, 0);

  const financialHealth = totalBillsAmount > 0 ? (paidBillsAmount / totalBillsAmount) * 100 : 100;

  // Chart Data Preparation
  const expensesByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.keys(expensesByCategory).map(key => ({
    name: t(`cat.${key}`) || key,
    amount: expensesByCategory[key]
  }));

  // Daily Trend (Last 7 days mock-ish logic for simplicity or real logic)
  // Let's aggregate by date
  const expensesByDate = expenses.reduce((acc, e) => {
    const date = format(parseISO(e.date), 'MMM dd');
    acc[date] = (acc[date] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const lineData = Object.keys(expensesByDate).map(key => ({
    date: key,
    amount: expensesByDate[key]
  })).slice(-7); // Last 7 entries

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">{t("dashboard.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("dashboard.subtitle")}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="glass card-hover border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.billsMonth")}</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBillsAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(paidBillsAmount)} {t("dashboard.paidSoFar")}
            </p>
          </CardContent>
        </Card>

        <Card className="glass card-hover border-l-4 border-l-secondary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.paidBills")}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary-foreground">
              {currentMonthBills.filter(b => b.status === 'paid').length} / {currentMonthBills.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.billsCleared")}
            </p>
          </CardContent>
        </Card>

        <Card className="glass card-hover border-l-4 border-l-destructive">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.weeklySpend")}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalWeeklyExpenses)}</div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(totalTodayExpenses)} {t("dashboard.today")}
            </p>
          </CardContent>
        </Card>
        
        <Card className="glass card-hover border-l-4 border-l-accent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("dashboard.financialHealth")}</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(financialHealth)}%</div>
            <Progress value={financialHealth} className="h-2 mt-2" indicatorClassName="bg-accent" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Expenses by Category Chart */}
        <Card className="col-span-4 glass">
          <CardHeader>
            <CardTitle>{t("dashboard.spendingCategory")}</CardTitle>
            <CardDescription>{t("dashboard.spendingCategorySub")}</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.2)" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Trend Chart */}
        <Card className="col-span-3 glass">
          <CardHeader>
            <CardTitle>{t("dashboard.dailyTrend")}</CardTitle>
            <CardDescription>{t("dashboard.dailyTrendSub")}</CardDescription>
          </CardHeader>
          <CardContent>
             <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={lineData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground)/0.2)" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="amount" stroke="hsl(var(--secondary))" fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
