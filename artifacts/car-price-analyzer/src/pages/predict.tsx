import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useGetCarOptions, 
  usePredictPrice, 
  useGetDepreciationCurve, 
  useRecommendByBudget,
  getListHistoryQueryKey,
  PredictRequest
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getDeviceId, formatRupee } from "@/lib/helpers";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle2, Car, TrendingDown, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

const formSchema = z.object({
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  year: z.coerce.number().min(1990, "Year must be 1990 or later").max(new Date().getFullYear(), "Year cannot be in the future"),
  kmsDriven: z.coerce.number().min(0, "KMs cannot be negative").max(1000000, "KMs seems too high"),
  fuelType: z.string().min(1, "Fuel type is required"),
  transmission: z.string().min(1, "Transmission is required"),
  ownerType: z.string().min(1, "Owner type is required"),
});

export default function PredictPrice() {
  const queryClient = useQueryClient();
  const { data: options, isLoading: isLoadingOptions } = useGetCarOptions();
  const predictMutation = usePredictPrice();

  const [predictedData, setPredictedData] = useState<any>(null);
  const [predictionParams, setPredictionParams] = useState<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      brand: "",
      model: "",
      year: new Date().getFullYear() - 3,
      kmsDriven: 30000,
      fuelType: "",
      transmission: "",
      ownerType: "",
    }
  });

  const selectedBrand = form.watch("brand");
  const availableModels = options?.brandModels.find(b => b.brand === selectedBrand)?.models || [];

  function onSubmit(values: z.infer<typeof formSchema>) {
    const payload: PredictRequest = {
      ...values,
      deviceId: getDeviceId()
    };
    
    predictMutation.mutate({ data: payload }, {
      onSuccess: (data) => {
        setPredictedData(data);
        setPredictionParams({ brand: values.brand, model: values.model, estimatedPrice: data.estimatedPrice });
        queryClient.invalidateQueries({ queryKey: getListHistoryQueryKey({ deviceId: getDeviceId() }) });
      }
    });
  }

  function handleReset() {
    form.reset();
    setPredictedData(null);
    setPredictionParams(null);
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Predict Resale Value</h1>
        <p className="text-muted-foreground">Get an accurate, AI-driven valuation for your used car.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-4 rounded-2xl shadow-sm border h-fit sticky top-24">
          <CardHeader>
            <CardTitle>Car Details</CardTitle>
            <CardDescription>Enter the specifications of the vehicle.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingOptions ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand</FormLabel>
                        <Select onValueChange={(val) => { field.onChange(val); form.setValue("model", ""); }} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select Brand" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {options?.brands.map(brand => (
                              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedBrand}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select Model" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableModels.map(model => (
                              <SelectItem key={model} value={model}>{model}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="year"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Year</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="kmsDriven"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>KMs Driven</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="fuelType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fuel Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select Fuel" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {options?.fuelTypes.map(fuel => (
                              <SelectItem key={fuel} value={fuel}>{fuel}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="transmission"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transmission</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Transmission" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {options?.transmissions.map(t => (
                              <SelectItem key={t} value={t}>{t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ownerType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select Owner" /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {options?.ownerTypes.map(o => (
                              <SelectItem key={o} value={o}>{o}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="flex-1" disabled={predictMutation.isPending}>
                      {predictMutation.isPending ? "Analyzing..." : "Predict Price"}
                    </Button>
                    <Button type="button" variant="outline" onClick={handleReset}>Reset</Button>
                  </div>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-8 space-y-6">
          {!predictedData && !predictMutation.isPending ? (
            <Card className="rounded-2xl border-dashed bg-muted/20 flex flex-col items-center justify-center p-12 min-h-[400px] text-center">
              <Car className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <h3 className="text-xl font-medium text-foreground mb-2">Ready to appraise</h3>
              <p className="text-muted-foreground max-w-md">
                Fill out the details on the left and hit predict to see market value, depreciation curves, and similar listings.
              </p>
            </Card>
          ) : predictMutation.isPending ? (
            <Card className="rounded-2xl p-8 min-h-[400px] flex flex-col items-center justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mb-6" />
              <h3 className="text-xl font-medium mb-2 animate-pulse">Running market analysis...</h3>
              <p className="text-muted-foreground text-center max-w-sm">Comparing against thousands of listings to determine accurate resale value.</p>
            </Card>
          ) : predictedData ? (
            <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">
              {/* Main Result Card */}
              <Card className="rounded-2xl shadow-md border-primary/20 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
                <CardContent className="p-8 relative z-10">
                  <div className="flex flex-col md:flex-row justify-between md:items-end gap-6">
                    <div>
                      <p className="text-sm font-medium text-primary mb-1 uppercase tracking-wider">Estimated Value</p>
                      <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground mb-2">
                        {formatRupee(predictedData.estimatedPrice)}
                      </h2>
                      <p className="text-muted-foreground flex items-center gap-2">
                        Market Range: <span className="font-medium text-foreground">{formatRupee(predictedData.priceMin)} - {formatRupee(predictedData.priceMax)}</span>
                      </p>
                    </div>
                    
                    <div className={`px-4 py-3 rounded-xl flex items-center gap-3 border ${
                      predictedData.verdictTone === 'good' ? 'bg-green-500/10 text-green-700 border-green-500/20' : 
                      predictedData.verdictTone === 'warn' ? 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20' : 
                      'bg-blue-500/10 text-blue-700 border-blue-500/20'
                    }`}>
                      {predictedData.verdictTone === 'good' ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                      <span className="font-medium">{predictedData.verdict}</span>
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Market Average for Model</p>
                      <p className="text-xl font-bold">{formatRupee(predictedData.marketAverage)}</p>
                    </div>
                    {predictedData.depreciationPerYear && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Est. Yearly Depreciation</p>
                        <p className="text-xl font-bold text-destructive flex items-center gap-1">
                          <TrendingDown className="h-4 w-4" /> {formatRupee(predictedData.depreciationPerYear)} / yr
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Extras: Depreciation Curve & Recommendations */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <DepreciationChart brand={predictionParams.brand} model={predictionParams.model} />
                <Recommendations budget={predictionParams.estimatedPrice} />
              </div>

              {/* Similar Cars */}
              {predictedData.similarCars && predictedData.similarCars.length > 0 && (
                <Card className="rounded-2xl shadow-sm border">
                  <CardHeader>
                    <CardTitle>Similar Listings in Market</CardTitle>
                    <CardDescription>What others are asking for comparable vehicles.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {predictedData.similarCars.map((car: any, idx: number) => (
                        <div key={idx} className="flex flex-col p-4 rounded-xl bg-muted/30 border hover:border-primary/30 transition-colors">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold">{car.year} {car.brand} {car.model}</h4>
                            <span className="font-bold text-primary">{formatRupee(car.price)}</span>
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span className="bg-background px-2 py-1 rounded border">{car.kmsDriven.toLocaleString()} km</span>
                            <span className="bg-background px-2 py-1 rounded border">{car.fuelType}</span>
                            <span className="bg-background px-2 py-1 rounded border">{car.transmission}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DepreciationChart({ brand, model }: { brand: string, model: string }) {
  const { data, isLoading } = useGetDepreciationCurve({ brand, model }, {
    query: { enabled: !!brand && !!model, queryKey: ['depreciation', brand, model] }
  });

  return (
    <Card className="rounded-2xl shadow-sm border">
      <CardHeader>
        <CardTitle>Depreciation Curve</CardTitle>
        <CardDescription>Value retention over time</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[200px] w-full" />
        ) : data && data.points ? (
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.points}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="age" 
                  tickFormatter={(val) => `${val}y`}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  tickFormatter={(val) => `₹${(val/100000).toFixed(0)}L`}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <RechartsTooltip 
                  formatter={(val: number) => [formatRupee(val), "Value"]}
                  labelFormatter={(val) => `Age: ${val} years`}
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                />
                <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: "hsl(var(--primary))" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[200px] text-muted-foreground">No data available</div>
        )}
      </CardContent>
    </Card>
  );
}

function Recommendations({ budget }: { budget: number }) {
  const { data, isLoading } = useRecommendByBudget({ budget }, {
    query: { enabled: !!budget, queryKey: ['recommend', budget] }
  });

  return (
    <Card className="rounded-2xl shadow-sm border bg-secondary/30">
      <CardHeader>
        <CardTitle>Alternative Options</CardTitle>
        <CardDescription>Great cars under {formatRupee(budget)}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : data && data.recommendations ? (
          <div className="space-y-3">
            {data.recommendations.slice(0, 3).map((car, idx) => (
              <div key={idx} className="flex justify-between items-center bg-card p-3 rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">{car.year} {car.brand} {car.model}</p>
                  <p className="text-xs text-muted-foreground">{car.fuelType} • {car.kmsDriven.toLocaleString()} km</p>
                </div>
                <div className="text-sm font-bold text-primary">
                  {formatRupee(car.price)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground">No recommendations found.</div>
        )}
      </CardContent>
    </Card>
  );
}
