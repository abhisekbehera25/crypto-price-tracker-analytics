
import { useState, useRef, useEffect } from "react";
import { useAiAssistant, Message } from "@/providers/AiAssistantProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Send, RefreshCw, User, Bot, Sparkles, TrendingUp, TrendingDown, History, BarChart4, PlusCircle, XCircle } from "lucide-react";

export const AiAssistantPage = () => {
  const { messages, isLoading, sendMessage, getAnalysis, clearMessages } = useAiAssistant();
  const { cryptoData } = useCryptoData();
  const [inputMessage, setInputMessage] = useState("");
  const [selectedCrypto, setSelectedCrypto] = useState("bitcoin");
  const [isFetchingAnalysis, setIsFetchingAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;
    
    await sendMessage(inputMessage);
    setInputMessage("");
  };
  
  const handleGetAnalysis = async () => {
    setIsFetchingAnalysis(true);
    try {
      const result = await getAnalysis(selectedCrypto);
      setAnalysis(result);
    } finally {
      setIsFetchingAnalysis(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
          <p className="text-muted-foreground">Get market insights and trading help</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={clearMessages} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            New Chat
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="h-[calc(100vh-13rem)]">
            <CardHeader className="py-3 border-b">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Crypto AI Assistant
                </CardTitle>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  AI-Powered
                </Badge>
              </div>
              <CardDescription>Ask about crypto trends, investment strategies, and market analysis</CardDescription>
            </CardHeader>
            <ScrollArea className="flex-1 h-[calc(100%-10rem)]">
              <CardContent className="p-4">
                <div className="space-y-4">
                  {messages.map((message, index) => (
                    <div 
                      key={message.id} 
                      className={`flex ${message.role === "assistant" ? "justify-start" : "justify-end"}`}
                    >
                      <div 
                        className={`flex gap-3 max-w-[80%] ${
                          message.role === "assistant" 
                            ? "bg-muted rounded-lg p-3" 
                            : "bg-primary text-primary-foreground rounded-lg p-3"
                        }`}
                      >
                        <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                          message.role === "assistant" 
                            ? "bg-primary/10 text-primary" 
                            : "bg-primary-foreground/10 text-primary-foreground"
                        }`}>
                          {message.role === "assistant" 
                            ? <Bot className="h-5 w-5" /> 
                            : <User className="h-5 w-5" />}
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">
                            {message.role === "assistant" ? "AI Assistant" : "You"}
                          </div>
                          <div className="whitespace-pre-wrap">{message.content}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-3 max-w-[80%] bg-muted rounded-lg p-3">
                        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                          <Bot className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">AI Assistant</div>
                          <div className="flex gap-1 items-center">
                            <div className="h-2 w-2 bg-primary rounded-full animate-bounce"></div>
                            <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                            <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </CardContent>
            </ScrollArea>
            <CardFooter className="p-3 border-t">
              <form onSubmit={handleSubmit} className="flex gap-2 w-full">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Ask about crypto trends, strategies, or specific coins..."
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button type="submit" disabled={isLoading || !inputMessage.trim()}>
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </form>
            </CardFooter>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Market Analysis</CardTitle>
              <CardDescription>Get AI-powered analysis for any cryptocurrency</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Cryptocurrency</label>
                <select 
                  value={selectedCrypto}
                  onChange={(e) => setSelectedCrypto(e.target.value)}
                  className="w-full p-2 rounded-md border border-input bg-background"
                >
                  {cryptoData.map(crypto => (
                    <option key={crypto.id} value={crypto.id}>
                      {crypto.name} ({crypto.symbol.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
              <Button 
                onClick={handleGetAnalysis} 
                disabled={isFetchingAnalysis}
                className="w-full"
              >
                {isFetchingAnalysis ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Analysis
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
          
          {analysis && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">
                    {cryptoData.find(c => c.id === selectedCrypto)?.name} Analysis
                  </CardTitle>
                  <Badge 
                    variant={
                      analysis.result === "Bullish" ? "default" : 
                      analysis.result === "Bearish" ? "destructive" : 
                      "outline"
                    }
                  >
                    {analysis.result}
                  </Badge>
                </div>
                <CardDescription>AI confidence: {(analysis.confidence * 100).toFixed(0)}%</CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className={`p-1 rounded-full ${
                      analysis.result.includes("Bullish") 
                        ? "bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400" 
                        : analysis.result.includes("Bearish")
                          ? "bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                          : "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                    }`}>
                      {analysis.result.includes("Bullish") 
                        ? <TrendingUp className="h-4 w-4" /> 
                        : analysis.result.includes("Bearish")
                          ? <TrendingDown className="h-4 w-4" />
                          : <BarChart4 className="h-4 w-4" />
                      }
                    </div>
                    <span className="font-medium">
                      {analysis.type.charAt(0).toUpperCase() + analysis.type.slice(1)} Analysis
                    </span>
                  </div>
                  
                  <div className="mt-3 text-sm">
                    {analysis.summary}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-2 text-xs text-muted-foreground">
                Analysis generated at {new Date().toLocaleString()}
              </CardFooter>
            </Card>
          )}
          
          <Card>
            <CardHeader>
              <CardTitle>Quick Questions</CardTitle>
              <CardDescription>Common queries about crypto</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  "What's your opinion on Bitcoin?",
                  "Should I invest in Ethereum?",
                  "How does the current market look?",
                  "What's your prediction for crypto in 2025?",
                  "What are the best crypto investment strategies?"
                ].map((question, index) => (
                  <Button 
                    key={index}
                    variant="outline"
                    className="w-full justify-start text-left h-auto py-2"
                    onClick={() => {
                      setInputMessage(question);
                    }}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
