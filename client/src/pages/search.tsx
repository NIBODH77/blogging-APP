import { Layout } from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { Search as SearchIcon, ArrowUp, MessageCircle, Loader2 } from "lucide-react";
import { api, Question } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

function QuestionResult({ question }: { question: Question }) {
  return (
    <Card className="hover:bg-muted/30 transition-colors" data-testid={`card-result-${question.id}`}>
      <CardContent className="p-4">
        <Link href={`/question/${question.slug}`}>
          <h3 className="font-medium hover:text-primary cursor-pointer line-clamp-2" data-testid={`text-result-title-${question.id}`}>
            {question.title}
          </h3>
        </Link>
        
        {question.body && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{question.body}</p>
        )}

        <div className="flex flex-wrap gap-2 mt-2">
          {question.topics?.map((topic) => (
            <Link key={topic.id} href={`/topic/${topic.slug}`}>
              <Badge variant="secondary" className="text-xs cursor-pointer">
                {topic.name}
              </Badge>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Avatar className="h-5 w-5">
              <AvatarImage src={question.author?.avatarUrl || undefined} />
              <AvatarFallback className="text-[10px]">{question.author?.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span>{question.author?.displayName}</span>
          </div>
          <span className="flex items-center gap-1">
            <ArrowUp className="h-3 w-3" />
            {question.upvotesCount}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3 w-3" />
            {question.answersCount}
          </span>
          <span>
            {formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Search() {
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: results, isLoading, isFetching } = useQuery({
    queryKey: ["search", searchTerm],
    queryFn: () => api.search(searchTerm, 30),
    enabled: searchTerm.length >= 2,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      setSearchTerm(query.trim());
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-4 md:p-6">
        <h1 className="text-2xl font-bold mb-6" data-testid="text-page-title">Search</h1>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search questions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-24"
              data-testid="input-search"
            />
            <Button 
              type="submit" 
              size="sm" 
              className="absolute right-1 top-1/2 -translate-y-1/2"
              disabled={query.trim().length < 2}
              data-testid="button-search"
            >
              Search
            </Button>
          </div>
        </form>

        {searchTerm && (
          <p className="text-sm text-muted-foreground mb-4">
            {isLoading || isFetching ? (
              "Searching..."
            ) : results?.length ? (
              `Found ${results.length} results for "${searchTerm}"`
            ) : (
              `No results found for "${searchTerm}"`
            )}
          </p>
        )}

        {(isLoading || isFetching) && searchTerm ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : results?.length === 0 && searchTerm ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">No questions found matching your search.</p>
              <p className="text-sm text-muted-foreground mt-2">Try different keywords or browse topics.</p>
            </CardContent>
          </Card>
        ) : results && results.length > 0 ? (
          <div className="space-y-4">
            {results.map((question) => (
              <QuestionResult key={question.id} question={question} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Enter a search term to find questions</p>
              <p className="text-sm text-muted-foreground mt-2">Search for topics, questions, or keywords</p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
