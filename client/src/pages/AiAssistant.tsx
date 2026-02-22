import { useState, useRef, useEffect } from "react";
import { useRagQuery } from "@/hooks/use-rag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Bot, User, Send, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

type Message = { role: 'user' | 'assistant', content: string };

export function AiAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello. I am the Nexus Intelligence Layer. Ask me anything about your pipeline, leads, or enterprise data." }
  ]);
  const ragMutation = useRagQuery();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMsg = query;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setQuery("");

    ragMutation.mutate({ query: userMsg }, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      },
      onError: (err) => {
        setMessages(prev => [...prev, { role: 'assistant', content: `**Error:** Failed to execute query. ${err.message}` }]);
      }
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-muted/10">
      <div className="px-8 py-6 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" /> MultiModel Agent
        </h1>
        <p className="text-sm text-muted-foreground">Powered by Replit AI Integrations & RAG architecture.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-8" ref={scrollRef}>
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-6 py-4 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border shadow-sm text-card-foreground'}`}>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {ragMutation.isPending && (
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 rounded-full bg-card border border-border flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
              <div className="bg-card border border-border rounded-2xl px-6 py-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse delay-75"></span>
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150"></span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 bg-background border-t border-border/50">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative">
          <Input 
            className="w-full h-14 pl-6 pr-16 rounded-full bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-background text-base shadow-inner transition-all"
            placeholder="Query your CRM data..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={ragMutation.isPending}
          />
          <Button 
            size="icon" 
            type="submit" 
            className="absolute right-2 top-2 rounded-full w-10 h-10"
            disabled={!query.trim() || ragMutation.isPending}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
