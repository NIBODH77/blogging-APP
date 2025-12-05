import { Layout } from "@/components/layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { ArrowUp, ArrowDown, MessageCircle, Share2, Bookmark, MoreHorizontal, Send, Loader2, Users } from "lucide-react";
import { api, Question, Answer, Comment } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

function AnswerCard({ answer, questionId }: { answer: Answer; questionId: string }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [votes, setVotes] = useState(answer.upvotesCount - answer.downvotesCount);
  const [userVote, setUserVote] = useState(answer.userVote);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");

  const { data: comments } = useQuery({
    queryKey: ["comments", answer.id],
    queryFn: () => api.getComments(answer.id),
    enabled: showComments,
  });

  const handleVote = async (voteType: "up" | "down") => {
    try {
      const result = await api.voteAnswer(answer.id, voteType);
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

  const commentMutation = useMutation({
    mutationFn: () => api.createComment(answer.id, commentText),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", answer.id] });
      setCommentText("");
      toast({ title: "Comment added" });
    },
  });

  return (
    <Card className="border-0 border-b rounded-none" data-testid={`card-answer-${answer.id}`}>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 ${userVote === "up" ? "text-primary bg-primary/10" : ""}`}
              onClick={() => handleVote("up")}
              data-testid={`button-upvote-answer-${answer.id}`}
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
              data-testid={`button-downvote-answer-${answer.id}`}
            >
              <ArrowDown className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={answer.author?.avatarUrl || undefined} />
                <AvatarFallback>{answer.author?.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <Link href={`/profile/${answer.author?.id}`}>
                  <span className="font-medium text-sm hover:text-primary cursor-pointer">
                    {answer.author?.displayName}
                  </span>
                </Link>
                {answer.author?.headline && (
                  <p className="text-xs text-muted-foreground">{answer.author.headline}</p>
                )}
              </div>
              <span className="text-xs text-muted-foreground ml-auto">
                {formatDistanceToNow(new Date(answer.createdAt), { addSuffix: true })}
              </span>
            </div>

            <div className="prose prose-sm max-w-none mb-4" data-testid={`text-answer-body-${answer.id}`}>
              <p className="whitespace-pre-wrap">{answer.body}</p>
            </div>

            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground"
                onClick={() => setShowComments(!showComments)}
                data-testid={`button-toggle-comments-${answer.id}`}
              >
                <MessageCircle className="h-4 w-4 mr-1" />
                {answer.commentsCount} Comments
              </Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Share2 className="h-4 w-4 mr-1" />
                Share
              </Button>
            </div>

            {showComments && (
              <div className="mt-4 pl-4 border-l-2 border-muted space-y-3">
                {comments?.map((comment) => (
                  <div key={comment.id} className="text-sm">
                    <span className="font-medium">{comment.author?.displayName}: </span>
                    <span className="text-muted-foreground">{comment.body}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="min-h-[60px] text-sm"
                    data-testid={`textarea-comment-${answer.id}`}
                  />
                  <Button
                    size="sm"
                    onClick={() => commentMutation.mutate()}
                    disabled={!commentText.trim() || commentMutation.isPending}
                    data-testid={`button-submit-comment-${answer.id}`}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function QuestionDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [answerText, setAnswerText] = useState("");
  const [votes, setVotes] = useState(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const { data: question, isLoading } = useQuery({
    queryKey: ["question", slug],
    queryFn: () => api.getQuestion(slug!),
    enabled: !!slug,
  });

  const { data: answers, isLoading: answersLoading } = useQuery({
    queryKey: ["answers", question?.id],
    queryFn: () => api.getAnswers(question!.id),
    enabled: !!question?.id,
  });

  const { data: relatedQuestions } = useQuery({
    queryKey: ["related", question?.id],
    queryFn: () => api.getRelatedQuestions(question!.id, 5),
    enabled: !!question?.id,
  });

  useState(() => {
    if (question) {
      setVotes(question.upvotesCount - question.downvotesCount);
      setUserVote(question.userVote || null);
      setIsFollowing(question.isFollowing || false);
    }
  });

  const answerMutation = useMutation({
    mutationFn: () => api.createAnswer(question!.id, { body: answerText }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["answers", question?.id] });
      setAnswerText("");
      toast({ title: "Answer posted!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to post answer",
        variant: "destructive",
      });
    },
  });

  const handleVote = async (voteType: "up" | "down") => {
    if (!question) return;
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

  const handleFollow = async () => {
    if (!question) return;
    try {
      const result = await api.toggleQuestionFollow(question.id);
      setIsFollowing(result.following);
      toast({ title: result.following ? "Following question" : "Unfollowed question" });
    } catch (error) {
      console.error("Follow error:", error);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto p-4">
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </Layout>
    );
  }

  if (!question) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto p-4 text-center">
          <p className="text-muted-foreground">Question not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex gap-6 p-4 md:p-6">
        <div className="flex-1 max-w-3xl">
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-10 w-10 ${userVote === "up" ? "text-primary bg-primary/10" : ""}`}
                    onClick={() => handleVote("up")}
                    data-testid="button-upvote-question"
                  >
                    <ArrowUp className="h-6 w-6" />
                  </Button>
                  <span className={`text-lg font-semibold ${votes > 0 ? "text-primary" : votes < 0 ? "text-destructive" : ""}`}>
                    {votes}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-10 w-10 ${userVote === "down" ? "text-destructive bg-destructive/10" : ""}`}
                    onClick={() => handleVote("down")}
                    data-testid="button-downvote-question"
                  >
                    <ArrowDown className="h-6 w-6" />
                  </Button>
                </div>

                <div className="flex-1">
                  <h1 className="text-2xl font-bold mb-3" data-testid="text-question-title">
                    {question.title}
                  </h1>

                  {question.body && (
                    <p className="text-muted-foreground mb-4 whitespace-pre-wrap" data-testid="text-question-body">
                      {question.body}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 mb-4">
                    {question.topics?.map((topic) => (
                      <Link key={topic.id} href={`/topic/${topic.slug}`}>
                        <Badge variant="secondary" className="cursor-pointer">
                          {topic.name}
                        </Badge>
                      </Link>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={question.author?.avatarUrl || undefined} />
                        <AvatarFallback>{question.author?.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <Link href={`/profile/${question.author?.id}`}>
                          <span className="font-medium text-sm hover:text-primary cursor-pointer">
                            {question.author?.displayName}
                          </span>
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          Asked {formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button 
                        variant={isFollowing ? "secondary" : "outline"} 
                        size="sm"
                        onClick={handleFollow}
                        data-testid="button-follow-question"
                      >
                        {isFollowing ? "Following" : "Follow"}
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Bookmark className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4" data-testid="text-answers-count">
              {question.answersCount} {question.answersCount === 1 ? "Answer" : "Answers"}
            </h2>

            {answersLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : answers?.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No answers yet. Be the first to answer!</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                {answers?.map((answer) => (
                  <AnswerCard key={answer.id} answer={answer} questionId={question.id} />
                ))}
              </Card>
            )}
          </div>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3">Your Answer</h3>
              <Textarea
                placeholder="Write your answer here..."
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                className="min-h-[150px] mb-3"
                data-testid="textarea-answer"
              />
              <Button
                onClick={() => answerMutation.mutate()}
                disabled={!answerText.trim() || answerMutation.isPending}
                data-testid="button-submit-answer"
              >
                {answerMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Post Answer
              </Button>
            </CardContent>
          </Card>
        </div>

        <aside className="hidden lg:block w-72 space-y-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-3 text-sm">Question Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Views</span>
                  <span>{question.viewsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Answers</span>
                  <span>{question.answersCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Followers</span>
                  <span>{question.followersCount}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {relatedQuestions && relatedQuestions.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3 text-sm">Related Questions</h3>
                <div className="space-y-3">
                  {relatedQuestions.map((q) => (
                    <Link key={q.id} href={`/question/${q.slug}`}>
                      <p className="text-sm hover:text-primary cursor-pointer line-clamp-2">
                        {q.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </Layout>
  );
}
