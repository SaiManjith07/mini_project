import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Package, DollarSign, TrendingDown, LayoutDashboard } from "lucide-react";

const Reports = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Business Analytics</h1>
          <p className="text-muted-foreground mt-1">Visualize your business performance with Power BI</p>
        </div>

        <Tabs defaultValue="overall" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overall" className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Overall
            </TabsTrigger>
            <TabsTrigger value="inventory" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Inventory
            </TabsTrigger>
            <TabsTrigger value="sales" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Sales
            </TabsTrigger>
            <TabsTrigger value="expenses" className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Expenses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overall" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Overall Business Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border overflow-hidden bg-muted/20">
                  <iframe
                    title="Finance_Dashboard"
                    width="100%"
                    height="600"
                    src="https://app.powerbi.com/reportEmbed?reportId=12e7eab2-1f0b-4720-9b47-7de81d6511a7&autoAuth=true&ctid=a6ecbc32-0402-4534-8d13-4b85cbd217fc"
                    frameBorder="0"
                    allowFullScreen
                    className="w-full"
                  ></iframe>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Inventory Analytics Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border overflow-hidden bg-muted/20">
                  <iframe
                    title="Inventory Analytics"
                    width="100%"
                    height="600"
                    src="https://app.powerbi.com/view?r=YOUR_INVENTORY_REPORT_ID"
                    frameBorder="0"
                    allowFullScreen
                    className="w-full"
                  ></iframe>
                </div>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Replace YOUR_INVENTORY_REPORT_ID with your Power BI report ID for inventory tracking and analysis
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Sales Analytics Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border overflow-hidden bg-muted/20">
                  <iframe
                    title="Sales Analytics"
                    width="100%"
                    height="600"
                    src="https://app.powerbi.com/view?r=YOUR_SALES_REPORT_ID"
                    frameBorder="0"
                    allowFullScreen
                    className="w-full"
                  ></iframe>
                </div>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Replace YOUR_SALES_REPORT_ID with your Power BI report ID for sales tracking and revenue analysis
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5" />
                  Expenses Analytics Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border overflow-hidden bg-muted/20">
                  <iframe
                    title="Expenses Analytics"
                    width="100%"
                    height="600"
                    src="https://app.powerbi.com/view?r=YOUR_EXPENSES_REPORT_ID"
                    frameBorder="0"
                    allowFullScreen
                    className="w-full"
                  ></iframe>
                </div>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Replace YOUR_EXPENSES_REPORT_ID with your Power BI report ID for expense tracking and budget analysis
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-success/10">
                <span className="text-sm font-medium">Best Performing Category</span>
                <span className="text-sm text-success font-semibold">Electronics</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10">
                <span className="text-sm font-medium">Average Sale Value</span>
                <span className="text-sm text-primary font-semibold">$245</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-warning/10">
                <span className="text-sm font-medium">Top Expense Category</span>
                <span className="text-sm text-warning font-semibold">Marketing</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Revenue Growth</span>
                  <span className="text-success font-semibold">+12.5%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-profit rounded-full" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Expense Control</span>
                  <span className="text-success font-semibold">+8.3%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-gradient-profit rounded-full" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Profit Margin</span>
                  <span className="text-success font-semibold">+15.7%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-4/5 bg-gradient-profit rounded-full" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
