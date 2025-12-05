import { Layout } from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ArrowUp, ArrowDown, MessageCircle, Users, Eye, Plus, TrendingUp, Zap, Loader2 } from "lucide-react";
import { api, Question, Topic, Space } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

function QuestionCard({ question }: { question: Question }) {
  const [votes, setVotes] = useState(question.upvotesCount - question.downvotesCount);
  const [userVote, setUserVote] = useState(question.userVote);

  const handleVote = async (voteType: "up" | "down") => {
    try {
      const result = await api.voteQuestion(question.id, voteType);
      if (result.voted) {
        if (voteType === "up") {
          setVotes(prev => userVote === "down" ? prev + 2 : prev + 1);
        } else {
          setVotes(prev => userVote === "up" ? prev - 2 : prev - 1);
        }
        setUserVote(voteType);
      } else {
        if (userVote === "up") {
          setVotes(prev => prev - 1);
        } else if (userVote === "down") {
          setVotes(prev => prev + 1);
        }
        setUserVote(null);
      }
    } catch (error) {
      console.error("Vote error:", error);
    }
  };

  return (
    <Card className="hover:bg-muted/30 transition-colors border-0 border-b rounded-none" data-testid={`card-question-${question.id}`}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-1 min-w-[40px]">
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 ${userVote === "up" ? "text-primary bg-primary/10" : ""}`}
              onClick={() => handleVote("up")}
              data-testid={`button-upvote-${question.id}`}
            >
              <ArrowUp className="h-5 w-5" />
            </Button>
            <span className={`text-sm font-semibold ${votes > 0 ? "text-primary" : votes < 0 ? "text-destructive" : ""}`}>
              {votes}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 ${userVote === "down" ? "text-destructive bg-destructive/10" : ""}`}
              onClick={() => handleVote("down")}
              data-testid={`button-downvote-${question.id}`}
            >
              <ArrowDown className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 min-w-0">
            <Link href={`/question/${question.slug}`}>
              <h3 className="text-lg font-medium hover:text-primary cursor-pointer line-clamp-2" data-testid={`text-question-title-${question.id}`}>
                {question.title}
              </h3>
            </Link>

            {question.body && (
              <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                {question.body}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mt-3">
              {question.topics?.map((topic) => (
                <Link key={topic.id} href={`/topic/${topic.slug}`}>
                  <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80 text-xs" data-testid={`badge-topic-${topic.id}`}>
                    {topic.name}
                  </Badge>
                </Link>
              ))}
            </div>

            <div className="flex items-center flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={question.author?.avatarUrl || undefined} />
                  <AvatarFallback className="text-[10px]">{question.author?.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <Link href={`/profile/${question.author?.id}`}>
                  <span className="hover:text-foreground cursor-pointer">{question.author?.displayName}</span>
                </Link>
              </div>
              <span className="flex items-center gap-1">
                <MessageCircle className="h-3 w-3" />
                {question.answersCount}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {question.viewsCount}
              </span>
              <span>
                {formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TopicChip({ topic }: { topic: Topic }) {
  const [isFollowing, setIsFollowing] = useState(topic.isFollowing);

  const handleFollow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const result = await api.toggleTopicFollow(topic.id);
      setIsFollowing(result.following);
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  return (
    <Link href={`/topic/${topic.slug}`}>
      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
        <div>
          <p className="font-medium text-sm" data-testid={`text-topic-name-${topic.id}`}>{topic.name}</p>
          <p className="text-xs text-muted-foreground">{topic.questionsCount} questions</p>
        </div>
        <Button
          variant={isFollowing ? "secondary" : "outline"}
          size="sm"
          onClick={handleFollow}
          className="text-xs h-7"
          data-testid={`button-follow-topic-${topic.id}`}
        >
          {isFollowing ? "Following" : "Follow"}
        </Button>
      </div>
    </Link>
  );
}

function SpaceChip({ space }: { space: Space }) {
  return (
    <Link href={`/space/${space.slug}`}>
      <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
        <Avatar className="h-8 w-8">
          <AvatarImage src={space.iconUrl || undefined} />
          <AvatarFallback className="text-xs">{space.name.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate" data-testid={`text-space-name-${space.id}`}>{space.name}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Users className="h-3 w-3" />
            {space.membersCount}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("feed");

  const { data: feedQuestions, isLoading: feedLoading } = useQuery({
    queryKey: ["feed"],
    queryFn: () => api.getFeed({ limit: 50 }),
  });

  const { data: allQuestions, isLoading: allLoading } = useQuery({
    queryKey: ["questions"],
    queryFn: () => api.getQuestions({ limit: 50 }),
  });

  const { data: topics } = useQuery({
    queryKey: ["topics"],
    queryFn: () => api.getTopics({ limit: 10 }),
  });

  const { data: spaces } = useQuery({
    queryKey: ["spaces"],
    queryFn: () => api.getSpaces({ limit: 5 }),
  });

  const questions = activeTab === "feed" ? feedQuestions : allQuestions;
  const isLoading = activeTab === "feed" ? feedLoading : allLoading;

  return (
    <Layout>
      <div className="flex gap-6 p-4 md:p-6">
        <div className="flex-1 max-w-2xl mx-auto lg:mx-0">
          <div className="flex items-center justify-between mb-4">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="bg-transparent p-0 h-auto">
                <TabsTrigger 
                  value="feed" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground px-0 pr-4 pb-2 border-b-2 border-transparent data-[state=active]:border-primary rounded-none"
                  data-testid="tab-feed"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  For You
                </TabsTrigger>
                <TabsTrigger 
                  value="all" 
                  className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=active]:font-semibold text-muted-foreground px-0 pr-4 pb-2 border-b-2 border-transparent data-[state=active]:border-primary rounded-none"
                  data-testid="tab-all"
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Discover
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Link href="/ask">
              <Button size="sm" data-testid="button-ask-question">
                <Plus className="h-4 w-4 mr-1" />
                Ask
              </Button>
            </Link>
          </div>

          <div className="border rounded-lg overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : questions?.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground mb-4">No questions yet. Be the first to ask!</p>
                <Link href="/ask">
                  <Button>Ask a Question</Button>
                </Link>
              </div>
            ) : (
              questions?.map((question) => (
                <QuestionCard key={question.id} question={question} />
              ))
            )}
          </div>
        </div>

        <aside className="hidden lg:block w-72 space-y-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-primary" />
                Topics
              </h3>
              <div className="space-y-1">
                {topics?.slice(0, 5).map((topic) => (
                  <TopicChip key={topic.id} topic={topic} />
                ))}
              </div>
              {topics && topics.length > 5 && (
                <Link href="/topics">
                  <Button variant="ghost" size="sm" className="w-full mt-2 text-xs" data-testid="button-view-all-topics">
                    View All
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-primary" />
                Spaces
              </h3>
              <div className="space-y-1">
                {spaces?.slice(0, 5).map((space) => (
                  <SpaceChip key={space.id} space={space} />
                ))}
              </div>
              {spaces && spaces.length > 5 && (
                <Link href="/spaces">
                  <Button variant="ghost" size="sm" className="w-full mt-2 text-xs" data-testid="button-view-all-spaces">
                    View All
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </Layout>
  );
}
