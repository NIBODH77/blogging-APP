import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/abstract_geometric_shapes_with_soft_lighting.png";
import workspaceImage from "@assets/generated_images/modern_minimalist_workspace.png";
import techImage from "@assets/generated_images/abstract_digital_network_art.png";
import avatarImage from "@assets/generated_images/professional_writer_portrait.png";

export default function Home() {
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
                value="following" 
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-2 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
              >
                Following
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
            <PostCard
              id="1"
              title="The Art of Minimalist Design in Modern Web Applications"
              excerpt="Why less is more, and how negative space can transform your user interface from cluttered to curated. A deep dive into the principles of reduction."
              author={{ name: "Sarah Jenkins", avatar: avatarImage }}
              publishedAt="2 hrs ago"
              readTime="5"
              image={workspaceImage}
              category="Design"
              likes={124}
              comments={18}
            />
            <PostCard
              id="2"
              title="Understanding the Future of Digital Networks"
              excerpt="Blockchain, decentralized nodes, and the next evolution of the internet infrastructure. What you need to know to stay ahead."
              author={{ name: "David Chen", avatar: undefined }}
              publishedAt="4 hrs ago"
              readTime="8"
              image={techImage}
              category="Tech"
              likes={89}
              comments={12}
            />
            <PostCard
              id="3"
              title="Finding Clarity in Chaos: A Personal Journey"
              excerpt="Reflections on maintaining mental peace in a fast-paced world. Strategies for mindfulness that actually work for busy professionals."
              author={{ name: "Elena Rodriguez", avatar: undefined }}
              publishedAt="Yesterday"
              readTime="6"
              image={heroImage}
              category="Lifestyle"
              likes={256}
              comments={45}
            />
          </TabsContent>

          <TabsContent value="following">
            <div className="py-20 text-center text-muted-foreground">
                <p>Follow authors to see their latest posts here.</p>
            </div>
          </TabsContent>
          
          <TabsContent value="latest">
             <div className="py-20 text-center text-muted-foreground">
                <p>Loading latest content...</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
