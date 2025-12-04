import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Home() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts", "published"],
    queryFn: () => api.getPosts({ status: "published" }),
  });

  return (
    <Layout>
      <div className="px-4 pt-6 md:pt-10">
        <Tabs defaultValue="for-you" className="w-full">
          <div className="flex items-center justify-between mb-6 sticky top-14 md:top-0 z-30 bg-background/95 backdrop-blur-sm py-2 border-b border-transparent md:border-none">
            <TabsList className="bg-transparent p-0 h-auto space-x-6">
              <TabsTrigger 
                value="for-you" 
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-2 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
              >
                For You
              </TabsTrigger>
              <TabsTrigger 
                value="latest" 
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-2 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
              >
                Latest
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="for-you" className="mt-0 space-y-2 animate-in fade-in duration-500">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  excerpt={post.excerpt || ""}
                  author={{
                    name: post.author?.displayName || "Unknown",
                    avatar: post.author?.avatarUrl || undefined,
                  }}
                  publishedAt={post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : "Draft"}
                  readTime={post.readingTime?.toString() || "5"}
                  image={post.featuredImage || undefined}
                  category={post.category || undefined}
                  likes={post.likes}
                  comments={post.comments}
                  userReacted={post.userReacted}
                />
              ))
            ) : (
              <div className="py-20 text-center text-muted-foreground">
                <p>No posts yet. Be the first to write!</p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="latest" className="mt-0 space-y-2 animate-in fade-in duration-500">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  excerpt={post.excerpt || ""}
                  author={{
                    name: post.author?.displayName || "Unknown",
                    avatar: post.author?.avatarUrl || undefined,
                  }}
                  publishedAt={post.publishedAt ? formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true }) : "Draft"}
                  readTime={post.readingTime?.toString() || "5"}
                  image={post.featuredImage || undefined}
                  category={post.category || undefined}
                  likes={post.likes}
                  comments={post.comments}
                  userReacted={post.userReacted}
                />
              ))
            ) : (
              <div className="py-20 text-center text-muted-foreground">
                <p>No posts yet.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
