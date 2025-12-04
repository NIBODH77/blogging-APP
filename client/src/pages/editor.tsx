import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Image, MoreHorizontal, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Editor() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
       {/* Editor Header */}
       <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-4 h-16 flex items-center justify-between max-w-screen-xl mx-auto w-full">
          <div className="flex items-center gap-4">
             <Link href="/">
               <Button variant="ghost" size="icon" className="rounded-full">
                 <ArrowLeft className="w-5 h-5" />
               </Button>
             </Link>
             <span className="text-sm text-muted-foreground hidden md:inline-block">Draft in Jane's Blog</span>
          </div>
          <div className="flex items-center gap-3">
             <Button variant="ghost" size="sm" className="text-muted-foreground">
                Saved
             </Button>
             <Button variant="outline" size="sm" className="rounded-full px-6">
                Preview
             </Button>
             <Button size="sm" className="rounded-full px-6 bg-green-600 hover:bg-green-700 text-white">
                Publish
             </Button>
             <Button variant="ghost" size="icon">
                <MoreHorizontal className="w-5 h-5" />
             </Button>
          </div>
       </header>

       <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-12 animate-in fade-in duration-500">
          <div className="space-y-6">
             <div className="group relative">
                <Button variant="ghost" size="icon" className="absolute -left-12 top-2 hidden lg:flex text-muted-foreground hover:text-primary">
                   <Image className="w-5 h-5" />
                </Button>
                <input 
                   type="text" 
                   placeholder="Title" 
                   className="w-full bg-transparent text-4xl md:text-5xl font-serif font-bold placeholder:text-muted-foreground/50 focus:outline-none"
                />
             </div>
             
             <div className="min-h-[50vh]">
                <p className="text-xl text-muted-foreground/70 font-serif italic mb-8">Tell your story...</p>
                
                {/* Simulated Content Area */}
                <div className="prose prose-lg dark:prose-invert max-w-none focus:outline-none font-serif" contentEditable suppressContentEditableWarning>
                   <p>Start writing here...</p>
                </div>
             </div>
          </div>
       </main>
    </div>
  );
}
