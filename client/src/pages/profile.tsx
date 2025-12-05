import { Layout } from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { api, Question } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Link as LinkIcon, Calendar, ArrowUp, MessageCircle, Loader2, Award } from "lucide-react";
import { useState } from "react";

function QuestionItem({ question }: { question: Question }) {
  return (
    <Card className="hover:bg-muted/30 transition-colors">
      <CardContent className="p-4">
        <Link href={`/question/${question.slug}`}>
          <h3 className="font-medium hover:text-primary cursor-pointer line-clamp-2">
            {question.title}
          </h3>
        </Link>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <ArrowUp className="h-3 w-3" />
            {question.upvotesCount}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3 w-3" />
            {question.answersCount}
          </span>
          <span>{formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Profile() {
  const { id } = useParams<{ id?: string }>();
  const { user: currentUser } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);

  const profileId = id || currentUser?.id;
  const isOwnProfile = !id || id === currentUser?.id;

  const { data: profileUser, isLoading } = useQuery({
    queryKey: ["user", profileId],
    queryFn: () => api.getUser(profileId!),
    enabled: !!profileId,
  });

  const { data: questions } = useQuery({
    queryKey: ["questions", "user", profileId],
    queryFn: () => api.getQuestions({ authorId: profileId }),
    enabled: !!profileId,
  });

  const handleFollow = async () => {
    if (!profileUser) return;
    try {
      const result = await api.toggleFollow(profileUser.id);
      setIsFollowing(result.following);
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  const user = profileUser || currentUser;

  if (!user) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">User not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 pt-6 md:pt-10 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-8 mb-10">
          <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-background shadow-sm">
            <AvatarImage src={user.avatarUrl || undefined} />
            <AvatarFallback className="text-2xl">{user.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold" data-testid="text-profile-name">{user.displayName}</h1>
                <p className="text-muted-foreground">@{user.username}</p>
                {user.headline && (
                  <p className="text-sm text-muted-foreground mt-1">{user.headline}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isOwnProfile ? (
                  <Button variant="outline" className="rounded-full" data-testid="button-edit-profile">
                    Edit Profile
                  </Button>
                ) : (
                  <Button 
                    variant={isFollowing ? "secondary" : "default"} 
                    className="rounded-full"
                    onClick={handleFollow}
                    data-testid="button-follow-user"
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </Button>
                )}
              </div>
            </div>

            {user.bio && (
              <p className="text-base md:text-lg leading-relaxed max-w-2xl" data-testid="text-profile-bio">
                {user.bio}
              </p>
            )}

            {user.credentials && (
              <div className="flex items-center gap-2 text-sm">
                <Award className="w-4 h-4 text-primary" />
                <span>{user.credentials}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {user.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{user.location}</span>
                </div>
              )}
              {user.website && (
                <div className="flex items-center gap-1">
                  <LinkIcon className="w-4 h-4" />
                  <a href={user.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary hover:underline">
                    {user.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}</span>
              </div>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-1">
                <span className="font-bold text-foreground">{profileUser?.followersCount || 0}</span>
                <span className="text-muted-foreground">Followers</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-bold text-foreground">{profileUser?.followingCount || 0}</span>
                <span className="text-muted-foreground">Following</span>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="questions" className="w-full">
          <TabsList className="bg-transparent p-0 h-auto space-x-8 border-b border-border w-full justify-start rounded-none mb-6">
            <TabsTrigger 
              value="questions" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-3 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
              data-testid="tab-questions"
            >
              Questions
            </TabsTrigger>
            <TabsTrigger 
              value="answers" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-3 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
              data-testid="tab-answers"
            >
              Answers
            </TabsTrigger>
            <TabsTrigger 
              value="about" 
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground text-base px-0 pb-3 border-b-2 border-transparent data-[state=active]:border-primary rounded-none transition-all"
              data-testid="tab-about"
            >
              About
            </TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-4">
            {questions?.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No questions asked yet.</p>
                </CardContent>
              </Card>
            ) : (
              questions?.map((question) => (
                <QuestionItem key={question.id} question={question} />
              ))
            )}
          </TabsContent>
          
          <TabsContent value="answers">
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">Answers will appear here.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="about">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">About {user.displayName}</h3>
                {user.bio ? (
                  <p className="text-muted-foreground">{user.bio}</p>
                ) : (
                  <p className="text-muted-foreground">No bio available.</p>
                )}
                
                {user.expertiseAreas && user.expertiseAreas.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium mb-2">Expertise</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.expertiseAreas.map((area, index) => (
                        <span key={index} className="px-3 py-1 bg-secondary rounded-full text-sm">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
