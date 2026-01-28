import { useYouTubeVideos } from "@/hooks/useYouTubeVideos";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { SongTable } from "@/components/dashboard/SongTable";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";

const Index = () => {
  const { data, isLoading, error, refetch } = useYouTubeVideos();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20">
        <div className="container py-8">
          <LoadingState />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20">
        <div className="container flex items-center justify-center py-16">
          <ErrorState
            message={error.message}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20">
      <div className="container py-8">
        <DashboardHeader
          totalVideos={data?.totalVideos || 0}
          lastUpdated={data?.lastUpdated || null}
          fromCache={data?.fromCache || false}
        />
        {data?.videos && data.videos.length > 0 ? (
          <SongTable videos={data.videos} />
        ) : (
          <div className="py-16 text-center text-muted-foreground">
            No CNY 2026 songs found yet. Check back later!
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
