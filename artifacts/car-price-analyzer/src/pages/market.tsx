import { useState } from "react";
import { useGetMarketAnalysis, useGetMarketInsights, useGetCarOptions } from "@workspace/api-client-react";
import { formatRupee } from "@/lib/helpers";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts";
import { Filter, X, TrendingUp, TrendingDown, IndianRupee } from "lucide-react";

export default function MarketAnalysis() {
  const { data: options } = useGetCarOptions();
  
  const [filters, setFilters] = useState({
    brand: "",
    yearMin: "",
    yearMax: "",
  });
  
  const [activeFilters, setActiveFilters] = useState({});

  const { data: analysis, isLoading: isLoadingAnalysis } = useGetMarketAnalysis(activeFilters, {
    query: { queryKey: ['market-analysis', activeFilters] }
  });

  const { data: insights, isLoading: isLoadingInsights } = useGetMarketInsights();

  const applyFilters = () => {
    const cleanFilters: any = {};
    if (filters.brand && filters.brand !== "all") cleanFilters.brand = filters.brand;
    if (filters.yearMin) cleanFilters.yearMin = parseInt(filters.yearMin);
    if (filters.yearMax) cleanFilters.yearMax = parseInt(filters.yearMax);
    setActiveFilters(cleanFilters);
  };

  const clearFilters = () => {
    setFilters({ brand: "", yearMin: "", yearMax: "" });
    setActiveFilters({});
  };

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Market Analysis</h1>
        <p className="text-muted-foreground">Explore macro trends, price distributions, and market demands.</p>
      </div>

      {/* Filters */}
      <Card className="rounded-2xl border shadow-sm bg-card">
        <CardContent className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full space-y-2">
              <Label>Brand</Label>
              <Select value={filters.brand} onValueChange={(v) => setFilters({...filters, brand: v})}>
                <SelectTrigger><SelectValue placeholder="All Brands" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Brands</SelectItem>
                  {options?.brands.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full md:w-32 space-y-2">
              <Label>Year Min</Label>
              <Input type="number" placeholder="e.g. 2015" value={filters.yearMin} onChange={(e) => setFilters({...filters, yearMin: e.target.value})} />
            </div>
            <div className="w-full md:w-32 space-y-2">
              <Label>Year Max</Label>
              <Input type="number" placeholder="e.g. 2023" value={filters.yearMax} onChange={(e) => setFilters({...filters, yearMax: e.target.value})} />
            </div>
            <div className="w-full md:w-auto flex gap-2">
              <Button onClick={applyFilters} className="flex-1 md:flex-none gap-2">
                <Filter className="h-4 w-4" /> Filter
              </Button>
              {Object.keys(activeFilters).length > 0 && (
                <Button variant="outline" onClick={clearFilters} size="icon">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Charts */}
      {isLoadingAnalysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[350px] rounded-2xl" />
          <Skeleton className="h-[350px] rounded-2xl" />
        </div>
      ) : analysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <Card className="rounded-2xl border shadow-sm">
            <CardHeader>
              <CardTitle>Average Price by Brand</CardTitle>
              <CardDescription>Market valuation across manufacturers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.priceByBrand.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" tickFormatter={(v) => `${(v/100000).toFixed(0)}L`} tick={{fontSize: 12, fill: "hsl(var(--muted-foreground))"}} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="brand" width={80} tick={{fontSize: 12, fill: "hsl(var(--foreground))", fontWeight: 500}} axisLine={false} tickLine={false} />
                    <RechartsTooltip 
                      formatter={(val: number) => [formatRupee(val), "Avg Price"]}
                      cursor={{fill: 'hsl(var(--muted))'}}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Bar dataKey="averagePrice" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border shadow-sm">
            <CardHeader>
              <CardTitle>Market Demand Trend</CardTitle>
              <CardDescription>Number of listings by manufacturing year</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analysis.demandTrend}>
                    <defs>
                      <linearGradient id="colorListings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="year" tick={{fontSize: 12, fill: "hsl(var(--muted-foreground))"}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fontSize: 12, fill: "hsl(var(--muted-foreground))"}} axisLine={false} tickLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Area type="monotone" dataKey="listings" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#colorListings)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle>Price Distribution by Fuel Type</CardTitle>
              <CardDescription>Average price comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.priceByFuel} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="fuelType" tick={{fontSize: 12, fill: "hsl(var(--muted-foreground))"}} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => `${(v/100000).toFixed(0)}L`} tick={{fontSize: 12, fill: "hsl(var(--muted-foreground))"}} axisLine={false} tickLine={false} />
                    <RechartsTooltip 
                      formatter={(val: number) => [formatRupee(val), "Avg Price"]}
                      cursor={{fill: 'hsl(var(--muted))'}}
                      contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Bar dataKey="averagePrice" radius={[6, 6, 0, 0]} barSize={40}>
                      {analysis.priceByFuel.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

        </div>
      ) : null}

      {/* Insights */}
      <div className="pt-8">
        <h2 className="text-2xl font-bold tracking-tight mb-6">Market Leaderboards</h2>
        {isLoadingInsights ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        ) : insights ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InsightCard title="Premium Segment" icon={TrendingUp} data={insights.mostExpensive} color="text-primary" />
            <InsightCard title="Value Segment" icon={TrendingDown} data={insights.cheapest} color="text-green-500" />
            <InsightCard title="Best Resale Value" icon={IndianRupee} data={insights.bestResale} format={(v: number) => `${(v*100).toFixed(1)}%`} color="text-blue-500" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function InsightCard({ title, icon: Icon, data, format = (v: number) => formatRupee(v), color }: any) {
  return (
    <Card className="rounded-2xl border shadow-sm overflow-hidden">
      <div className="bg-secondary/30 p-4 border-b flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-background shadow-sm ${color}`}>
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-bold">{title}</h3>
      </div>
      <CardContent className="p-0">
        <div className="divide-y">
          {data.slice(0, 5).map((item: any, i: number) => (
            <div key={i} className="flex justify-between p-4 hover:bg-muted/20 transition-colors items-center">
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground font-mono text-sm w-4">{i + 1}</span>
                <span className="font-medium">{item.brand}</span>
              </div>
              <span className={`font-semibold ${i === 0 ? color : 'text-muted-foreground'}`}>{format(item.value)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
