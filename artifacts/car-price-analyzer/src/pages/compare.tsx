import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetCarOptions, useCompareCars, CompareRequest, getListHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatRupee } from "@/lib/helpers";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ArrowLeftRight, Check, Minus, Trophy } from "lucide-react";

const carSchema = z.object({
  brand: z.string().min(1, "Brand required"),
  model: z.string().min(1, "Model required"),
  year: z.coerce.number().min(1990).max(new Date().getFullYear()),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
});

const compareSchema = z.object({
  car1: carSchema,
  car2: carSchema,
});

export default function CompareCars() {
  const queryClient = useQueryClient();
  const { data: options, isLoading: isLoadingOptions } = useGetCarOptions();
  const compareMutation = useCompareCars();
  
  const [result, setResult] = useState<any>(null);

  const form = useForm<z.infer<typeof compareSchema>>({
    resolver: zodResolver(compareSchema),
    defaultValues: {
      car1: { brand: "", model: "", year: new Date().getFullYear() - 3, fuelType: "", transmission: "" },
      car2: { brand: "", model: "", year: new Date().getFullYear() - 2, fuelType: "", transmission: "" }
    }
  });

  const watchCar1Brand = form.watch("car1.brand");
  const watchCar2Brand = form.watch("car2.brand");

  const models1 = options?.brandModels.find(b => b.brand === watchCar1Brand)?.models || [];
  const models2 = options?.brandModels.find(b => b.brand === watchCar2Brand)?.models || [];

  function onSubmit(values: z.infer<typeof compareSchema>) {
    const payload: CompareRequest = {
      car1: { ...values.car1 },
      car2: { ...values.car2 }
    };
    
    // clean up empties
    if (!payload.car1.fuelType) delete payload.car1.fuelType;
    if (!payload.car1.transmission) delete payload.car1.transmission;
    if (!payload.car2.fuelType) delete payload.car2.fuelType;
    if (!payload.car2.transmission) delete payload.car2.transmission;

    compareMutation.mutate({ data: payload }, {
      onSuccess: (data) => {
        setResult(data);
      }
    });
  }

  function CarFormFields({ prefix, models, title }: { prefix: "car1" | "car2", models: string[], title: string }) {
    return (
      <div className="space-y-4 p-6 bg-card rounded-2xl border shadow-sm">
        <h3 className="font-bold text-lg border-b pb-2 mb-4">{title}</h3>
        <FormField control={form.control} name={`${prefix}.brand`} render={({ field }) => (
          <FormItem>
            <FormLabel>Brand</FormLabel>
            <Select onValueChange={(v) => { field.onChange(v); form.setValue(`${prefix}.model`, ""); }} value={field.value}>
              <FormControl><SelectTrigger><SelectValue placeholder="Select Brand" /></SelectTrigger></FormControl>
              <SelectContent>{options?.brands.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name={`${prefix}.model`} render={({ field }) => (
          <FormItem>
            <FormLabel>Model</FormLabel>
            <Select onValueChange={field.onChange} value={field.value} disabled={!form.watch(`${prefix}.brand`)}>
              <FormControl><SelectTrigger><SelectValue placeholder="Select Model" /></SelectTrigger></FormControl>
              <SelectContent>{models.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name={`${prefix}.year`} render={({ field }) => (
          <FormItem>
            <FormLabel>Year</FormLabel>
            <FormControl><Input type="number" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name={`${prefix}.fuelType`} render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs">Fuel (Optional)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl><SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="none">Any</SelectItem>
                  {options?.fuelTypes.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormItem>
          )} />

          <FormField control={form.control} name={`${prefix}.transmission`} render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs">Trans. (Optional)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl><SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="none">Any</SelectItem>
                  {options?.transmissions.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormItem>
          )} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Compare Cars</h1>
        <p className="text-muted-foreground">Evaluate two cars side-by-side to find the better value.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {isLoadingOptions ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Skeleton className="h-[400px] rounded-2xl" />
              <Skeleton className="h-[400px] rounded-2xl" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-center">
              <CarFormFields prefix="car1" models={models1} title="Vehicle A" />
              <div className="hidden md:flex bg-primary/10 text-primary p-4 rounded-full">
                <ArrowLeftRight className="h-6 w-6" />
              </div>
              <CarFormFields prefix="car2" models={models2} title="Vehicle B" />
            </div>
          )}
          
          <div className="flex justify-center">
            <Button size="lg" type="submit" className="w-full md:w-64 rounded-xl" disabled={compareMutation.isPending || isLoadingOptions}>
              {compareMutation.isPending ? "Comparing..." : "Compare Vehicles"}
            </Button>
          </div>
        </form>
      </Form>

      {result && (
        <div className="animate-in slide-in-from-bottom-8 duration-500 space-y-6">
          <Card className={`rounded-2xl border-2 ${result.winner === 'car1' ? 'border-primary bg-primary/5' : result.winner === 'car2' ? 'border-primary bg-primary/5' : 'border-muted'}`}>
            <CardContent className="p-6 md:p-8 flex flex-col items-center text-center">
              <Trophy className="h-12 w-12 text-yellow-500 mb-4" />
              <h2 className="text-2xl font-bold mb-2">
                {result.winner === 'car1' ? `Winner: ${result.car1.brand} ${result.car1.model}` : 
                 result.winner === 'car2' ? `Winner: ${result.car2.brand} ${result.car2.model}` : 
                 "It's a Tie!"}
              </h2>
              <p className="text-muted-foreground max-w-2xl">{result.summary}</p>
            </CardContent>
          </Card>

          <div className="overflow-x-auto rounded-2xl border shadow-sm bg-card">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b">
                  <th className="p-4 font-medium text-muted-foreground w-1/3">Feature</th>
                  <th className={`p-4 font-bold text-lg w-1/3 ${result.winner === 'car1' ? 'text-primary' : ''}`}>
                    {result.car1.year} {result.car1.brand} {result.car1.model}
                  </th>
                  <th className={`p-4 font-bold text-lg w-1/3 border-l ${result.winner === 'car2' ? 'text-primary' : ''}`}>
                    {result.car2.year} {result.car2.brand} {result.car2.model}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Estimated Price</td>
                  <td className="p-4 font-bold text-xl">{formatRupee(result.car1.estimatedPrice)}</td>
                  <td className="p-4 font-bold text-xl border-l">{formatRupee(result.car2.estimatedPrice)}</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Resale Score</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Progress value={result.car1.resaleScore} className="h-2 flex-1" />
                      <span className="text-sm font-bold w-8">{result.car1.resaleScore}</span>
                    </div>
                    <span className="text-xs text-muted-foreground mt-1 block">{result.car1.resaleLabel}</span>
                  </td>
                  <td className="p-4 border-l">
                    <div className="flex items-center gap-3">
                      <Progress value={result.car2.resaleScore} className="h-2 flex-1" />
                      <span className="text-sm font-bold w-8">{result.car2.resaleScore}</span>
                    </div>
                    <span className="text-xs text-muted-foreground mt-1 block">{result.car2.resaleLabel}</span>
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Yearly Depreciation</td>
                  <td className="p-4 text-destructive">
                    {result.car1.depreciationPerYear ? `-${formatRupee(result.car1.depreciationPerYear)}` : 'N/A'}
                  </td>
                  <td className="p-4 border-l text-destructive">
                    {result.car2.depreciationPerYear ? `-${formatRupee(result.car2.depreciationPerYear)}` : 'N/A'}
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Mileage</td>
                  <td className="p-4">{result.car1.mileageKmpl} kmpl</td>
                  <td className="p-4 border-l">{result.car2.mileageKmpl} kmpl</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Fuel Type</td>
                  <td className="p-4 capitalize">{result.car1.fuelType}</td>
                  <td className="p-4 border-l capitalize">{result.car2.fuelType}</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Transmission</td>
                  <td className="p-4 capitalize">{result.car1.transmission}</td>
                  <td className="p-4 border-l capitalize">{result.car2.transmission}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
