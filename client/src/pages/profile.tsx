import { Layout } from "@/components/layout";
import { PostCard } from "@/components/post-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Link as LinkIcon, Calendar } from "lucide-react";
import avatarImage from "@assets/generated_images/professional_writer_portrait.png";
import workspaceImage from "@assets/generated_images/modern_minimalist_workspace.png";

export default function Profile() {
  return (
    <Layout>
      <div className="px-4 pt-6 md:pt-10 animate-in fade-in duration-500">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8 mb-10">
           <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-background shadow-sm">
              <AvatarImage src={avatarImage} />
              <AvatarFallback>JD</AvatarFallback>
           </Avatar>
           
           <div className="flex-1 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif">Jane Doe</h1>
                    <p className="text-muted-foreground">@janedoe</p>
                 </div>
                 <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-full">Edit Profile</Button>
                    <Button variant="default" className="rounded-full">Share</Button>
                 </div>
              </div>

              <p className="text-base md:text-lg leading-relaxed max-w-2xl">
                 Digital nomad, UI designer, and coffee enthusiast. Writing about the intersection of technology, design, and mindfulness.
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                 <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>San Francisco, CA</span>
                 </div>
                 <div className="flex items-center gap-1">
                    <LinkIcon className="w-4 h-4" />
                    <a href="#" className="hover:text-primary hover:underline">janedoe.design</a>
                 </div>
                 <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Joined March 2023</span>
                 </div>
              </div>

              <div className="flex items-center gap-6 text-sm">
                 <div className="flex items-center gap-1">
                    <span className="font-bold text-foreground">1,205</span>
                    <span className="text-muted-foreground">Followers</span>
                 </div>
                 <div className="flex items-center gap-1">
                    <span className="font-bold text-foreground">56</span>
                    <span className="text-muted-foreground">Following</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="bg-transparent p-0 h-auto space-x-8 border-b border-border w-full justify-start rounded-none mb-6">
            <TabsTrigger 
              value="posts" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-3 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
            >
              Posts
            </TabsTrigger>
            <TabsTrigger 
              value="about" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-3 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
            >
              About
            </TabsTrigger>
            <TabsTrigger 
              value="saved" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-3 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
            >
              Saved
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-2">
             <PostCard
              id="1"
              title="The Art of Minimalist Design in Modern Web Applications"
              excerpt="Why less is more, and how negative space can transform your user interface from cluttered to curated."
              author={{ name: "Jane Doe", avatar: avatarImage }}
              publishedAt="2 days ago"
              readTime="5"
              image={workspaceImage}
              category="Design"
              likes={124}
              comments={18}
            />
          </TabsContent>
          
          <TabsContent value="about">
             <div className="py-10 text-muted-foreground">
                About content would go here.
             </div>
          </TabsContent>

          <TabsContent value="saved">
             <div className="py-10 text-center text-muted-foreground">
                Private saved posts.
             </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
