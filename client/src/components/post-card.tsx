import { Heart, MessageCircle, Bookmark, Share2, MoreHorizontal } from "lucide-react";
import { Link } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PostCardProps {
  id: string;
  title: string;
  excerpt: string;
  author: {
    name: string;
    avatar?: string;
  };
  publishedAt: string;
  readTime: string;
  image?: string;
  category?: string;
  likes: number;
  comments: number;
  userReacted?: boolean;
}

export function PostCard({ id, title, excerpt, author, publishedAt, readTime, image, category, likes, comments, userReacted }: PostCardProps) {
  return (
    <div className="group relative border-b border-border/50 last:border-0 py-8 px-4 md:px-0 hover:bg-muted/30 transition-colors -mx-4 md:mx-0 md:rounded-xl">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
            <Avatar className="w-5 h-5">
              <AvatarImage src={author.avatar} />
              <AvatarFallback>{author.name[0]}</AvatarFallback>
            </Avatar>
            <span className="text-foreground">{author.name}</span>
            <span>•</span>
            <span>{publishedAt}</span>
            {category && (
              <>
                <span>•</span>
                <Badge variant="secondary" className="rounded-full px-2 py-0 text-[10px] font-normal h-5">
                  {category}
                </Badge>
              </>
            )}
          </div>
          
          <Link href={`/post/${id}`}>
            <h2 className="font-serif text-xl md:text-2xl font-bold leading-tight group-hover:text-primary/80 transition-colors cursor-pointer mb-2">
              {title}
            </h2>
          </Link>
          
          <Link href={`/post/${id}`}>
            <p className="text-muted-foreground text-sm md:text-base line-clamp-2 md:line-clamp-3 leading-relaxed cursor-pointer">
              {excerpt}
            </p>
          </Link>

          <div className="flex items-center justify-between pt-2">
             <div className="flex items-center gap-4 text-muted-foreground">
                <span className="text-xs">{readTime} min read</span>
                <div className={`flex items-center gap-1 hover:text-primary transition-colors cursor-pointer ${userReacted ? "text-red-500" : ""}`}>
                    <Heart className={`w-4 h-4 ${userReacted ? "fill-current" : ""}`} />
                    <span className="text-xs">{likes}</span>
                </div>
                <div className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer">
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-xs">{comments}</span>
                </div>
             </div>
             <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                     <Bookmark className="w-4 h-4" />
                 </Button>
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                     <MoreHorizontal className="w-4 h-4" />
                 </Button>
             </div>
          </div>
        </div>

        {image && (
          <Link href={`/post/${id}`}>
             <div className="w-full md:w-40 aspect-[4/3] md:aspect-square rounded-xl overflow-hidden bg-muted flex-shrink-0 order-first md:order-last mb-4 md:mb-0">
                <img 
                  src={image} 
                  alt={title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
             </div>
          </Link>
        )}
      </div>
    </div>
  );
}
