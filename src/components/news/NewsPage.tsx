
import { useState, useEffect } from "react";
import { useNews } from "@/providers/NewsProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatDistanceToNow } from "date-fns";
import { Newspaper, Search, Clock, RefreshCw, Share2, Bookmark, ChevronRight, Filter, BarChart, Cpu, Scale, Lightbulb } from "lucide-react";

export const NewsPage = () => {
  const { news, isLoading, refreshNews, getNewsByCategory } = useNews();
  const { cryptoData } = useCryptoData();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  
  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshNews();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };
  
  // Filter news based on searchTerm and activeTab
  const filteredNews = news.filter(item => {
    const matchesSearch = 
      searchTerm === "" || 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesCategory = 
      activeTab === "all" || 
      item.category === activeTab;
      
    return matchesSearch && matchesCategory;
  });
  
  const getCategoryIcon = (category: string) => {
    switch(category) {
      case "market":
        return <BarChart className="h-4 w-4" />;
      case "technology":
        return <Cpu className="h-4 w-4" />;
      case "regulation":
        return <Scale className="h-4 w-4" />;
      case "opinion":
        return <Lightbulb className="h-4 w-4" />;
      default:
        return <Newspaper className="h-4 w-4" />;
    }
  };
  
  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (error) {
      return "Unknown time";
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Crypto News</h1>
          <p className="text-muted-foreground">Latest updates from the crypto world</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative w-full md:w-auto md:flex-1 max-w-lg">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search news..."
            className="w-full pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <Filter className="h-3.5 w-3.5 mr-1" />
            Sort
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="all">All News</TabsTrigger>
          <TabsTrigger value="market">Markets</TabsTrigger>
          <TabsTrigger value="technology">Technology</TabsTrigger>
          <TabsTrigger value="regulation">Regulation</TabsTrigger>
          <TabsTrigger value="opinion">Opinion</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="space-y-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <RefreshCw className="h-8 w-8 text-muted-foreground animate-spin" />
              </div>
              <h3 className="text-lg font-medium">Loading news...</h3>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Newspaper className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No news found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNews.map(item => (
                <Card key={item.id} className="overflow-hidden flex flex-col">
                  {item.image && (
                    <div className="relative h-48 w-full overflow-hidden">
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="w-full h-full object-cover transition-transform hover:scale-105 duration-200"
                      />
                      <div className="absolute top-2 right-2">
                        <Badge className="flex items-center gap-1 bg-black/70 hover:bg-black/80 text-white">
                          {getCategoryIcon(item.category)}
                          <span className="capitalize">{item.category}</span>
                        </Badge>
                      </div>
                    </div>
                  )}
                  <CardHeader className={item.image ? "pt-3 pb-0" : ""}>
                    <CardTitle className="text-lg leading-tight line-clamp-2">{item.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-xs mt-2">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(item.publishedAt)}</span>
                      {item.source && (
                        <>
                          <span className="inline-block mx-1">•</span>
                          <span>{item.source}</span>
                        </>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className={item.image ? "py-3" : "py-2"}>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {item.description}
                    </p>
                    
                    {item.relatedCoins && item.relatedCoins.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {item.relatedCoins.map(coinId => {
                          const coin = cryptoData.find(c => c.id === coinId);
                          return coin ? (
                            <Badge key={coinId} variant="outline" className="flex items-center gap-1">
                              <img src={coin.image} alt={coin.name} className="h-3 w-3" />
                              <span>{coin.symbol.toUpperCase()}</span>
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="pt-0 mt-auto border-t flex justify-between">
                    <Button variant="ghost" size="sm" asChild>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        Read More
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </a>
                    </Button>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon">
                        <Bookmark className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
          
          {filteredNews.length > 0 && (
            <div className="flex justify-center mt-6">
              <Button variant="outline">Load More</Button>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="market">
          {/* Content for market news tab will be automatically populated based on filtered news */}
        </TabsContent>
        
        <TabsContent value="technology">
          {/* Content for technology news tab will be automatically populated based on filtered news */}
        </TabsContent>
        
        <TabsContent value="regulation">
          {/* Content for regulation news tab will be automatically populated based on filtered news */}
        </TabsContent>
        
        <TabsContent value="opinion">
          {/* Content for opinion news tab will be automatically populated based on filtered news */}
        </TabsContent>
      </Tabs>
    </div>
  );
};
