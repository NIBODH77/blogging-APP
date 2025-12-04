import { Layout } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/modern_minimalist_workspace.png";
import avatarImage from "@assets/generated_images/professional_writer_portrait.png";

export default function PostDetail() {
  return (
    <Layout>
      <article className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Hero Image */}
        <div className="w-full h-[300px] md:h-[400px] overflow-hidden relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-60 z-10" />
          <img 
            src={heroImage} 
            alt="Cover" 
            className="w-full h-full object-cover"
          />
          <div className="absolute top-6 left-4 z-20 md:hidden">
             <Link href="/">
               <Button variant="secondary" size="icon" className="rounded-full bg-background/50 backdrop-blur-md">
                 <ArrowLeft className="w-5 h-5" />
               </Button>
             </Link>
          </div>
        </div>

        <div className="px-4 md:px-8 max-w-2xl mx-auto">
          {/* Header */}
          <header className="mb-8 text-center">
             <div className="flex items-center justify-center gap-2 text-sm text-primary font-medium uppercase tracking-wider mb-4">
                <span>Design</span>
                <span>•</span>
                <span>5 min read</span>
             </div>
             <h1 className="font-serif text-3xl md:text-5xl font-bold leading-tight mb-6 text-foreground">
               The Art of Minimalist Design in Modern Web Applications
             </h1>
             <p className="text-xl text-muted-foreground font-serif italic mb-8">
               Why less is more, and how negative space can transform your user interface.
             </p>

             <div className="flex items-center justify-center gap-4">
                <Avatar className="w-12 h-12 border-2 border-background">
                  <AvatarImage src={avatarImage} />
                  <AvatarFallback>SJ</AvatarFallback>
                </Avatar>
                <div className="text-left">
                   <div className="font-medium text-foreground">Sarah Jenkins</div>
                   <div className="text-sm text-muted-foreground">Nov 15, 2024</div>
                </div>
                <Button variant="outline" size="sm" className="rounded-full ml-4 h-8">
                  Follow
                </Button>
             </div>
          </header>

          <Separator className="mb-8" />

          {/* Content */}
          <div className="prose prose-lg dark:prose-invert max-w-none font-serif leading-loose">
            <p className="first-letter:text-5xl first-letter:font-bold first-letter:mr-3 first-letter:float-left">
              Minimalism is not just about removing elements; it's about keeping only what is necessary. In a world cluttered with information, clarity is power.
            </p>
            <p>
              When we design for the web, we often feel the urge to fill every pixel. We worry that white space looks "empty" or "unfinished." But in reality, that space is active. It guides the eye, creates breathing room, and emphasizes what truly matters.
            </p>
            <h2>The Power of Negative Space</h2>
            <p>
              Negative space is the silence between the notes. Without it, the music is just noise. In UI design, it separates components, groups related information, and creates a visual hierarchy without the need for heavy borders or boxes.
            </p>
            <blockquote>
              "Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away." - Antoine de Saint-Exupéry
            </blockquote>
            <p>
              Consider the most successful apps you use daily. They likely share a common trait: they get out of the way. The interface recedes, allowing the content to take center stage.
            </p>
            <h3>Typography as Interface</h3>
            <p>
              With fewer graphical elements, typography becomes the primary structural tool. Scale, weight, and line height do the heavy lifting of organization. A bold serif heading paired with a clean sans-serif body text creates a classic, trustworthy aesthetic that never goes out of style.
            </p>
            <p>
              As we move forward in the digital age, the ability to synthesize complex information into simple, digestible formats will be the defining skill of great designers.
            </p>
          </div>

          {/* Actions */}
          <div className="mt-12 py-6 border-t border-b border-border flex items-center justify-between">
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors cursor-pointer">
                   <Heart className="w-6 h-6" />
                   <span>124</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors cursor-pointer">
                   <MessageCircle className="w-6 h-6" />
                   <span>18</span>
                </div>
             </div>
             <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon">
                   <Bookmark className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon">
                   <Share2 className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon">
                   <MoreHorizontal className="w-5 h-5" />
                </Button>
             </div>
          </div>
        </div>
      </article>
    </Layout>
  );
}
