import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function Editor() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  const { data: topics } = useQuery({
    queryKey: ["topics"],
    queryFn: () => api.getTopics({ limit: 20 }),
  });

  const createQuestionMutation = useMutation({
    mutationFn: () => 
      api.createQuestion({
        title,
        body: body || undefined,
        topicIds: selectedTopics,
      }),
    onSuccess: (question) => {
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      toast({
        title: "Question posted!",
        description: "Your question is now live.",
      });
      setLocation(`/question/${question.slug}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to post question",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!title.trim()) {
      toast({
        title: "Title required",
        description: "Please add a question title",
        variant: "destructive",
      });
      return;
    }
    createQuestionMutation.mutate();
  };

  const toggleTopic = (topicId: string) => {
    setSelectedTopics(prev => 
      prev.includes(topicId) 
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-4 h-16 flex items-center justify-between max-w-screen-xl mx-auto w-full">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <span className="text-sm font-medium">Ask a Question</span>
        </div>
        <Button 
          size="sm" 
          className="rounded-full px-6"
          onClick={handleSubmit}
          disabled={createQuestionMutation.isPending || !title.trim()}
          data-testid="button-submit"
        >
          {createQuestionMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Post Question
        </Button>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 animate-in fade-in duration-500">
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Your Question
            </label>
            <Input 
              type="text" 
              placeholder="Start your question with 'What', 'How', 'Why'..." 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xl font-medium"
              data-testid="input-title"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Add details (optional)
            </label>
            <Textarea
              placeholder="Provide more context or background information..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[200px] resize-none"
              data-testid="textarea-body"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">
              Add Topics (helps others find your question)
            </label>
            
            {selectedTopics.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedTopics.map(topicId => {
                  const topic = topics?.find(t => t.id === topicId);
                  return topic ? (
                    <Badge key={topicId} variant="default" className="flex items-center gap-1">
                      {topic.name}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => toggleTopic(topicId)}
                      />
                    </Badge>
                  ) : null;
                })}
              </div>
            )}

            <Card>
              <CardContent className="p-3">
                <div className="flex flex-wrap gap-2">
                  {topics?.filter(t => !selectedTopics.includes(t.id)).map(topic => (
                    <Badge 
                      key={topic.id} 
                      variant="outline" 
                      className="cursor-pointer hover:bg-secondary"
                      onClick={() => toggleTopic(topic.id)}
                      data-testid={`button-add-topic-${topic.id}`}
                    >
                      + {topic.name}
                    </Badge>
                  ))}
                  {(!topics || topics.length === 0) && (
                    <p className="text-sm text-muted-foreground">No topics available yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <h4 className="font-medium mb-2">Tips for getting good answers:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Be specific and clear about what you want to know</li>
                <li>Provide relevant context and background</li>
                <li>Check if your question has been asked before</li>
                <li>Add relevant topics to reach the right audience</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
