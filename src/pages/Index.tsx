import { useYouTubeVideos } from "@/hooks/useYouTubeVideos";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { SongTable } from "@/components/dashboard/SongTable";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";
import lanternsDecoration from "@/assets/lanterns-decoration.png";
import coinsDecoration from "@/assets/coins-decoration.png";

const Index = () => {
  const { data, isLoading, error, refetch } = useYouTubeVideos();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20 relative overflow-hidden">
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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/20 relative overflow-hidden">
      {/* Decorative lanterns - top corners */}
      <div className="absolute top-0 left-0 w-48 md:w-72 opacity-40 -translate-x-1/4 -translate-y-1/4 pointer-events-none">
        <img src={lanternsDecoration} alt="" className="w-full" />
      </div>
      <div className="absolute top-0 right-0 w-48 md:w-72 opacity-40 translate-x-1/4 -translate-y-1/4 pointer-events-none scale-x-[-1]">
        <img src={lanternsDecoration} alt="" className="w-full" />
      </div>
      
      {/* Decorative coins - bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 md:w-96 opacity-20 translate-y-1/3 pointer-events-none">
        <img src={coinsDecoration} alt="" className="w-full" />
      </div>
      
      {/* Main content */}
      <div className="container py-8 relative z-10">
        <DashboardHeader
          totalVideos={data?.totalVideos || 0}
          lastUpdated={data?.lastUpdated || null}
          fromCache={data?.fromCache || false}
        />
        {data?.videos && data.videos.length > 0 ? (
          <SongTable videos={data.videos} />
        ) : (
          <div className="py-16 text-center text-muted-foreground">
            <p className="text-lg">暂无歌曲</p>
            <p className="mt-2 text-sm">新年歌曲正在加载中...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
