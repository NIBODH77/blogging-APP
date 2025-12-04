import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Editor() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("");

  const createPostMutation = useMutation({
    mutationFn: (status: "draft" | "published") => 
      api.createPost({
        title,
        content,
        excerpt: excerpt || content.substring(0, 200),
        category: category || undefined,
        status,
        readingTime: Math.ceil(content.split(/\s+/).length / 200),
      }),
    onSuccess: (post, status) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      toast({
        title: status === "published" ? "Post published!" : "Draft saved!",
        description: status === "published" ? "Your post is now live." : "Your draft has been saved.",
      });
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save post",
        variant: "destructive",
      });
    },
  });

  const handlePublish = () => {
    if (!title.trim()) {
      toast({
        title: "Title required",
        description: "Please add a title to your post",
        variant: "destructive",
      });
      return;
    }
    if (!content.trim()) {
      toast({
        title: "Content required",
        description: "Please add some content to your post",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate("published");
  };

  const handleSaveDraft = () => {
    if (!title.trim() || !content.trim()) return;
    createPostMutation.mutate("draft");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
       {/* Editor Header */}
       <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-4 h-16 flex items-center justify-between max-w-screen-xl mx-auto w-full">
          <div className="flex items-center gap-4">
             <Link href="/">
               <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back">
                 <ArrowLeft className="w-5 h-5" />
               </Button>
             </Link>
             <span className="text-sm text-muted-foreground hidden md:inline-block">New Post</span>
          </div>
          <div className="flex items-center gap-3">
             <Button 
               variant="ghost" 
               size="sm" 
               onClick={handleSaveDraft}
               disabled={!title.trim() || !content.trim() || createPostMutation.isPending}
               data-testid="button-save-draft"
             >
                {createPostMutation.isPending ? "Saving..." : "Save Draft"}
             </Button>
             <Button 
               size="sm" 
               className="rounded-full px-6 bg-green-600 hover:bg-green-700 text-white"
               onClick={handlePublish}
               disabled={createPostMutation.isPending}
               data-testid="button-publish"
             >
                {createPostMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Publish
             </Button>
          </div>
       </header>

       <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-12 animate-in fade-in duration-500">
          <div className="space-y-6">
             <Input 
                type="text" 
                placeholder="Title" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent text-4xl md:text-5xl font-serif font-bold placeholder:text-muted-foreground/50 border-0 focus-visible:ring-0 px-0"
                data-testid="input-title"
             />

             <div className="flex gap-4">
                <Input 
                  type="text" 
                  placeholder="Brief excerpt (optional)" 
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="flex-1"
                  data-testid="input-excerpt"
                />
                <Input 
                  type="text" 
                  placeholder="Category (optional)" 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-40"
                  data-testid="input-category"
                />
             </div>
             
             <Textarea
                placeholder="Tell your story..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[50vh] text-lg font-serif leading-relaxed resize-none border-0 focus-visible:ring-0 px-0"
                data-testid="textarea-content"
             />
          </div>
       </main>
    </div>
  );
}
