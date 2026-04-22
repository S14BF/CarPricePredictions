import { useListHistory, useDeleteHistoryItem, useClearHistory, getListHistoryQueryKey } from "@workspace/api-client-react";
import { getDeviceId, formatRupee } from "@/lib/helpers";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Trash2, History, Car, AlertTriangle } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function SearchHistory() {
  const deviceId = getDeviceId();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data, isLoading } = useListHistory({ deviceId }, {
    query: { queryKey: getListHistoryQueryKey({ deviceId }) }
  });

  const deleteMutation = useDeleteHistoryItem();
  const clearMutation = useClearHistory();

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListHistoryQueryKey({ deviceId }) });
        toast({ title: "Item deleted from history" });
      }
    });
  };

  const handleClear = () => {
    clearMutation.mutate({ params: { deviceId } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListHistoryQueryKey({ deviceId }) });
        toast({ title: "History cleared successfully" });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Search History</h1>
          <p className="text-muted-foreground">Your past predictions and valuations.</p>
        </div>
        
        {data && data.items.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-2">
                <Trash2 className="h-4 w-4" /> Clear All
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear History</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all your past predictions from this device. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
        </div>
      ) : data && data.items.length > 0 ? (
        <div className="space-y-4">
          {data.items.map((item) => (
            <Card key={item.id} className="rounded-2xl border shadow-sm hover:border-primary/30 transition-colors overflow-hidden group">
              <CardContent className="p-0 flex flex-col sm:flex-row items-stretch sm:items-center">
                
                <div className="p-6 bg-secondary/30 flex-shrink-0 flex items-center justify-center sm:border-r border-b sm:border-b-0 w-full sm:w-32">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Valuation</p>
                    <p className="font-bold text-primary">{formatRupee(item.predictedPrice)}</p>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg">{item.year} {item.brand} {item.model}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Car className="h-3.5 w-3.5" /> {item.kmsDriven.toLocaleString()} km</span>
                      <span className="hidden sm:inline text-border">•</span>
                      <span>{item.fuelType}</span>
                      <span className="hidden sm:inline text-border">•</span>
                      <span>{item.transmission}</span>
                      <span className="hidden sm:inline text-border">•</span>
                      <span>{item.ownerType}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-0 pt-4 sm:pt-0 mt-2 sm:mt-0">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <History className="h-3 w-3" /> {format(new Date(item.createdAt), "MMM d, yyyy")}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDelete(item.id)}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-2xl border-dashed bg-muted/20 flex flex-col items-center justify-center p-16 text-center">
          <div className="bg-background p-4 rounded-full shadow-sm mb-4">
            <History className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium mb-2">No history found</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            You haven't made any car price predictions yet. Run a prediction to see it saved here.
          </p>
          <Button asChild>
            <a href="/predict">Predict Price Now</a>
          </Button>
        </Card>
      )}
    </div>
  );
}
