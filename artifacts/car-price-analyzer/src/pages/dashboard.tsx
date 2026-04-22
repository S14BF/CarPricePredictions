import { useGetCarOptions, useGetMarketInsights } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Car, TrendingUp, History, Scale, ArrowRight, ShieldCheck, Banknote } from "lucide-react";
import { formatRupee } from "@/lib/helpers";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: options, isLoading: isLoadingOptions } = useGetCarOptions();
  const { data: insights, isLoading: isLoadingInsights } = useGetMarketInsights();

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-card border shadow-sm p-8 md:p-12 lg:p-16">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <ShieldCheck className="h-4 w-4" /> Data-backed precision
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-6 leading-[1.1]">
            Value your car with <span className="text-primary">market accuracy.</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
            Get instant resale estimates, compare models, and track market trends to make the smartest automotive decisions.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <Link href="/predict" className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-8 text-base font-medium text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors gap-2">
              Predict Price <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/compare" className="inline-flex h-12 items-center justify-center rounded-xl bg-secondary px-8 text-base font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors gap-2">
              Compare Cars
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section>
        <h2 className="text-2xl font-bold mb-6 tracking-tight flex items-center gap-2">
          <ActivityIcon className="h-6 w-6 text-primary" /> Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isLoadingOptions ? (
            <>
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </>
          ) : options?.stats ? (
            <>
              <StatCard 
                title="Analyzed Listings" 
                value={options.stats.totalCars.toLocaleString("en-IN")} 
                icon={Car} 
                trend="Live Data" 
              />
              <StatCard 
                title="Average Market Price" 
                value={formatRupee(options.stats.averagePrice)} 
                icon={Banknote} 
                trend="Based on current market"
              />
              <StatCard 
                title="Most Popular Brand" 
                value={options.stats.mostPopularBrand} 
                icon={TrendingUp} 
                trend="Highest search volume"
              />
            </>
          ) : null}
        </div>
      </section>

      {/* Navigation Cards */}
      <section>
        <h2 className="text-2xl font-bold mb-6 tracking-tight">Tools & Analytics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <NavCard href="/predict" title="Predict" desc="Get an AI-driven valuation" icon={Car} />
          <NavCard href="/compare" title="Compare" desc="Side-by-side analysis" icon={Scale} />
          <NavCard href="/market" title="Market" desc="Trends and insights" icon={TrendingUp} />
          <NavCard href="/history" title="History" desc="Your past searches" icon={History} />
        </div>
      </section>

      {/* Insights Teaser */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" /> Market Highlights
          </h2>
          <Button variant="ghost" asChild>
            <Link href="/market" className="text-sm font-medium">View all <ArrowRight className="h-4 w-4 ml-1" /></Link>
          </Button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isLoadingInsights ? (
            <>
              <Skeleton className="h-48 rounded-2xl" />
              <Skeleton className="h-48 rounded-2xl" />
            </>
          ) : insights ? (
            <>
              <Card className="rounded-2xl shadow-sm border overflow-hidden">
                <div className="bg-secondary/50 p-4 border-b">
                  <h3 className="font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" /> Best Resale Value Brands
                  </h3>
                </div>
                <CardContent className="p-0">
                  <div className="divide-y">
                    {insights.bestResale.slice(0, 3).map((item, i) => (
                      <div key={item.brand} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground font-mono text-sm w-4">{i + 1}</span>
                          <span className="font-medium">{item.brand}</span>
                        </div>
                        <span className="text-green-600 font-medium">{(item.value * 100).toFixed(1)}% retention</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm border overflow-hidden">
                <div className="bg-secondary/50 p-4 border-b">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Car className="h-4 w-4 text-primary" /> Most Listed Brands
                  </h3>
                </div>
                <CardContent className="p-0">
                  <div className="divide-y">
                    {insights.mostListed.slice(0, 3).map((item, i) => (
                      <div key={item.brand} className="flex justify-between p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground font-mono text-sm w-4">{i + 1}</span>
                          <span className="font-medium">{item.brand}</span>
                        </div>
                        <span className="text-muted-foreground font-medium">{item.value.toLocaleString()} listings</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>
      </section>

    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend }: { title: string; value: string; icon: any; trend: string }) {
  return (
    <Card className="rounded-2xl shadow-sm border p-6 relative overflow-hidden group hover:border-primary/30 transition-colors">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:scale-110 transition-transform">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="text-3xl font-bold tracking-tight mb-2">{value}</div>
      <p className="text-xs text-muted-foreground font-medium">{trend}</p>
    </Card>
  );
}

function NavCard({ href, title, desc, icon: Icon }: { href: string; title: string; desc: string; icon: any }) {
  return (
    <Link href={href} className="group block">
      <Card className="rounded-2xl shadow-sm border p-6 h-full hover:border-primary/50 hover:shadow-md transition-all duration-300">
        <div className="mb-4 text-primary bg-primary/10 w-12 h-12 flex items-center justify-center rounded-xl group-hover:scale-110 transition-transform">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors">{title}</h3>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </Card>
    </Link>
  );
}

function ActivityIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}>
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  );
}
