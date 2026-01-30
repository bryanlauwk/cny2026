import { Link } from "react-router-dom";
import { useYouTubeVideos } from "@/hooks/useYouTubeVideos";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { SongTable } from "@/components/dashboard/SongTable";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { ErrorState } from "@/components/dashboard/ErrorState";
import { Button } from "@/components/ui/button";
import { Trophy } from "lucide-react";

const Index = () => {
  const { data, isLoading, error, refetch } = useYouTubeVideos();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-5xl py-8">
          <LoadingState />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-5xl flex items-center justify-center py-16">
          <ErrorState
            message={error.message}
            onRetry={() => refetch()}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Site logo/credit - Editorial masthead style */}
      <a 
        href="https://www.bryanlauwk.fun" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed top-5 right-6 z-50 group"
      >
        <span className="text-sm font-medium tracking-[0.15em] text-foreground/50 group-hover:text-primary transition-colors duration-300">
          bryanlauwk
        </span>
        <span className="text-sm font-medium tracking-[0.15em] text-primary/70 group-hover:text-primary transition-colors duration-300">
          .fun
        </span>
      </a>

      {/* Main container with editorial max-width */}
      <div className="container max-w-5xl">
        <DashboardHeader
          totalVideos={data?.totalVideos || 0}
          lastUpdated={data?.lastUpdated || null}
          fromCache={data?.fromCache || false}
        />

        {/* World Cup entry button */}
        <div className="flex justify-center pb-8">
          <Link to="/worldcup">
            <Button variant="outline" className="gap-2">
              <Trophy className="h-4 w-4" />
              理想型世界杯
            </Button>
          </Link>
        </div>
        
        {data?.videos && data.videos.length > 0 ? (
          <div className="pb-16">
            <SongTable videos={data.videos} />
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-muted-foreground">暂无歌曲</p>
          </div>
        )}
      </div>
      
      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container max-w-5xl">
          <p className="text-center text-xs text-muted-foreground">
            数据来源：YouTube · 仅收录马来西亚新年歌曲
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
