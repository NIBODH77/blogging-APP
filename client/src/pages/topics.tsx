import { Layout } from "@/components/layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { api, Topic, Question } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Hash, Plus, Loader2, ArrowUp, MessageCircle, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

function TopicCard({ topic }: { topic: Topic }) {
  const [isFollowing, setIsFollowing] = useState(topic.isFollowing);
  const [followersCount, setFollowersCount] = useState(topic.followersCount);

  const handleFollow = async () => {
    try {
      const result = await api.toggleTopicFollow(topic.id);
      setIsFollowing(result.following);
      setFollowersCount(prev => result.following ? prev + 1 : prev - 1);
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  return (
    <Card className="hover:bg-muted/30 transition-colors" data-testid={`card-topic-${topic.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Hash className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <Link href={`/topic/${topic.slug}`}>
              <h3 className="font-semibold hover:text-primary cursor-pointer" data-testid={`text-topic-name-${topic.id}`}>
                {topic.name}
              </h3>
            </Link>
            {topic.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{topic.description}</p>
            )}
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span>{topic.questionsCount} questions</span>
              <span>{followersCount} followers</span>
            </div>
          </div>
          <Button
            variant={isFollowing ? "secondary" : "default"}
            size="sm"
            onClick={handleFollow}
            data-testid={`button-follow-topic-${topic.id}`}
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateTopicDialog() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const createMutation = useMutation({
    mutationFn: () => api.createTopic({ name, description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      setOpen(false);
      setName("");
      setDescription("");
      toast({ title: "Topic created!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create topic",
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-topic">
          <Plus className="h-4 w-4 mr-2" />
          Create Topic
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a Topic</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <Input
            placeholder="Topic name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            data-testid="input-topic-name"
          />
          <Textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            data-testid="textarea-topic-description"
          />
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!name.trim() || createMutation.isPending}
            className="w-full"
            data-testid="button-submit-topic"
          >
            {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Create Topic
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TopicDetailView({ slug }: { slug: string }) {
  const { data: topic, isLoading } = useQuery({
    queryKey: ["topic", slug],
    queryFn: () => api.getTopic(slug),
    enabled: !!slug,
  });

  const { data: questions } = useQuery({
    queryKey: ["questions", "topic", topic?.id],
    queryFn: () => api.getQuestions({ topicId: topic?.id }),
    enabled: !!topic?.id,
  });

  const [isFollowing, setIsFollowing] = useState(topic?.isFollowing);
  const [followersCount, setFollowersCount] = useState(topic?.followersCount || 0);

  const handleFollow = async () => {
    if (!topic) return;
    try {
      const result = await api.toggleTopicFollow(topic.id);
      setIsFollowing(result.following);
      setFollowersCount(prev => result.following ? prev + 1 : prev - 1);
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!topic) {
    return <p className="text-center text-muted-foreground py-8">Topic not found</p>;
  }

  return (
    <div>
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Hash className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold" data-testid="text-topic-title">{topic.name}</h1>
              {topic.description && (
                <p className="text-muted-foreground mt-1">{topic.description}</p>
              )}
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span>{topic.questionsCount} questions</span>
                <span>{followersCount} followers</span>
              </div>
            </div>
            <Button
              variant={isFollowing ? "secondary" : "default"}
              onClick={handleFollow}
              data-testid="button-follow-topic-detail"
            >
              {isFollowing ? "Following" : "Follow Topic"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <h2 className="text-lg font-semibold mb-4">Questions about {topic.name}</h2>
      
      {questions?.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No questions yet for this topic.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {questions?.map((question) => (
            <Card key={question.id} className="hover:bg-muted/30 transition-colors">
              <CardContent className="p-4">
                <Link href={`/question/${question.slug}`}>
                  <h3 className="font-medium hover:text-primary cursor-pointer">{question.title}</h3>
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
          ))}
        </div>
      )}
    </div>
  );
}

export default function Topics() {
  const { slug } = useParams<{ slug?: string }>();

  const { data: topics, isLoading } = useQuery({
    queryKey: ["topics"],
    queryFn: () => api.getTopics({ limit: 50 }),
    enabled: !slug,
  });

  if (slug) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto p-4 md:p-6">
          <TopicDetailView slug={slug} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <TrendingUp className="h-6 w-6 text-primary" />
            Topics
          </h1>
          <CreateTopicDialog />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : topics?.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No topics yet. Create the first one!</p>
              <CreateTopicDialog />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {topics?.map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
