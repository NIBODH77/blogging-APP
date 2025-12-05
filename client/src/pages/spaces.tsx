import { Layout } from "@/components/layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { api, Space, Question } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Plus, Loader2, ArrowUp, ArrowDown, MessageCircle, Eye } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

function SpaceCard({ space }: { space: Space }) {
  const [isMember, setIsMember] = useState(space.isMember);
  const [membersCount, setMembersCount] = useState(space.membersCount);

  const handleJoin = async () => {
    try {
      if (isMember) {
        await api.leaveSpace(space.id);
        setIsMember(false);
        setMembersCount(prev => prev - 1);
      } else {
        await api.joinSpace(space.id);
        setIsMember(true);
        setMembersCount(prev => prev + 1);
      }
    } catch (error) {
      console.error("Join/Leave error:", error);
    }
  };

  return (
    <Card className="hover:bg-muted/30 transition-colors" data-testid={`card-space-${space.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={space.iconUrl || undefined} />
            <AvatarFallback className="text-lg">{space.name.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Link href={`/space/${space.slug}`}>
              <h3 className="font-semibold hover:text-primary cursor-pointer" data-testid={`text-space-name-${space.id}`}>
                {space.name}
              </h3>
            </Link>
            {space.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{space.description}</p>
            )}
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <Users className="h-3 w-3" />
              {membersCount} members
            </p>
          </div>
          <Button
            variant={isMember ? "secondary" : "default"}
            size="sm"
            onClick={handleJoin}
            data-testid={`button-join-space-${space.id}`}
          >
            {isMember ? "Joined" : "Join"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateSpaceDialog() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const createMutation = useMutation({
    mutationFn: () => api.createSpace({ name, description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
      setOpen(false);
      setName("");
      setDescription("");
      toast({ title: "Space created!" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create space",
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-space">
          <Plus className="h-4 w-4 mr-2" />
          Create Space
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a Space</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <Input
            placeholder="Space name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            data-testid="input-space-name"
          />
          <Textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            data-testid="textarea-space-description"
          />
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!name.trim() || createMutation.isPending}
            className="w-full"
            data-testid="button-submit-space"
          >
            {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Create Space
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SpaceDetailView({ slug }: { slug: string }) {
  const { data: space, isLoading } = useQuery({
    queryKey: ["space", slug],
    queryFn: () => api.getSpace(slug),
    enabled: !!slug,
  });

  const { data: questions } = useQuery({
    queryKey: ["questions", "space", space?.id],
    queryFn: () => api.getQuestions({ spaceId: space?.id }),
    enabled: !!space?.id,
  });

  const [isMember, setIsMember] = useState(space?.isMember);

  const handleJoin = async () => {
    if (!space) return;
    try {
      if (isMember) {
        await api.leaveSpace(space.id);
        setIsMember(false);
      } else {
        await api.joinSpace(space.id);
        setIsMember(true);
      }
    } catch (error) {
      console.error("Join/Leave error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!space) {
    return <p className="text-center text-muted-foreground py-8">Space not found</p>;
  }

  return (
    <div>
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={space.iconUrl || undefined} />
              <AvatarFallback className="text-2xl">{space.name.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-bold" data-testid="text-space-title">{space.name}</h1>
              {space.description && (
                <p className="text-muted-foreground mt-1">{space.description}</p>
              )}
              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                <Users className="h-4 w-4" />
                {space.membersCount} members
              </p>
            </div>
            <Button
              variant={isMember ? "secondary" : "default"}
              onClick={handleJoin}
              data-testid="button-join-space-detail"
            >
              {isMember ? "Joined" : "Join Space"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <h2 className="text-lg font-semibold mb-4">Questions in this Space</h2>
      
      {questions?.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No questions yet in this space.</p>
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

export default function Spaces() {
  const { slug } = useParams<{ slug?: string }>();

  const { data: spaces, isLoading } = useQuery({
    queryKey: ["spaces"],
    queryFn: () => api.getSpaces({ limit: 50 }),
    enabled: !slug,
  });

  if (slug) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto p-4 md:p-6">
          <SpaceDetailView slug={slug} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Spaces</h1>
          <CreateSpaceDialog />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : spaces?.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No spaces yet. Create the first one!</p>
              <CreateSpaceDialog />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {spaces?.map((space) => (
              <SpaceCard key={space.id} space={space} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
