const API_URL = "/api";

export interface ApiError {
  error: string;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  username: string;
  bio?: string | null;
  headline?: string | null;
  credentials?: string | null;
  expertiseAreas?: string[] | null;
  avatarUrl?: string | null;
  location?: string | null;
  website?: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string | null;
  followersCount?: number;
  followingCount?: number;
  isFollowing?: boolean;
}

export interface Space {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description?: string | null;
  iconUrl?: string | null;
  coverUrl?: string | null;
  visibility: string;
  membersCount: number;
  createdAt: string;
  owner?: User;
  isMember?: boolean;
}

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  iconUrl?: string | null;
  followersCount: number;
  questionsCount: number;
  createdAt: string;
  isFollowing?: boolean;
}

export interface Question {
  id: string;
  authorId: string;
  spaceId?: string | null;
  title: string;
  slug: string;
  body?: string | null;
  status: string;
  viewsCount: number;
  answersCount: number;
  upvotesCount: number;
  downvotesCount: number;
  followersCount: number;
  createdAt: string;
  publishedAt?: string | null;
  author?: User;
  topics?: Topic[];
  space?: Space | null;
  userVote?: string | null;
  isFollowing?: boolean;
}

export interface Answer {
  id: string;
  questionId: string;
  authorId: string;
  body: string;
  isDraft: boolean;
  upvotesCount: number;
  downvotesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  author?: User;
  userVote?: string | null;
}

export interface Comment {
  id: string;
  answerId: string;
  authorId: string;
  parentId?: string | null;
  body: string;
  upvotesCount: number;
  createdAt: string;
  updatedAt: string;
  author?: User;
}

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem("auth_token");
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem("auth_token", token);
    } else {
      localStorage.removeItem("auth_token");
    }
  }

  getToken() {
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({ error: "An error occurred" }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // Auth
  async signup(data: { email: string; password: string; displayName: string; username: string }) {
    return this.request<{ user: User; token: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async login(email: string, password: string) {
    return this.request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe() {
    return this.request<User>("/auth/me");
  }

  // Spaces
  async getSpaces(params?: { limit?: number }) {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", params.limit.toString());
    return this.request<Space[]>(`/spaces?${query.toString()}`);
  }

  async getSpace(slug: string) {
    return this.request<Space>(`/spaces/${slug}`);
  }

  async createSpace(data: { name: string; description?: string }) {
    return this.request<Space>("/spaces", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async joinSpace(id: string) {
    return this.request<{ joined: boolean }>(`/spaces/${id}/join`, {
      method: "POST",
    });
  }

  async leaveSpace(id: string) {
    return this.request<{ left: boolean }>(`/spaces/${id}/leave`, {
      method: "POST",
    });
  }

  // Topics
  async getTopics(params?: { limit?: number }) {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", params.limit.toString());
    return this.request<Topic[]>(`/topics?${query.toString()}`);
  }

  async getTopic(slug: string) {
    return this.request<Topic>(`/topics/${slug}`);
  }

  async createTopic(data: { name: string; description?: string }) {
    return this.request<Topic>("/topics", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async toggleTopicFollow(id: string) {
    return this.request<{ following: boolean }>(`/topics/${id}/follow`, {
      method: "POST",
    });
  }

  // Questions
  async getQuestions(params?: { spaceId?: string; topicId?: string; authorId?: string; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.spaceId) query.append("spaceId", params.spaceId);
    if (params?.topicId) query.append("topicId", params.topicId);
    if (params?.authorId) query.append("authorId", params.authorId);
    if (params?.limit) query.append("limit", params.limit.toString());
    return this.request<Question[]>(`/questions?${query.toString()}`);
  }

  async getFeed(params?: { limit?: number }) {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", params.limit.toString());
    return this.request<Question[]>(`/feed?${query.toString()}`);
  }

  async getQuestion(slug: string) {
    return this.request<Question>(`/questions/${slug}`);
  }

  async createQuestion(data: { title: string; body?: string; spaceId?: string; topicIds?: string[] }) {
    return this.request<Question>("/questions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateQuestion(id: string, data: Partial<Question>) {
    return this.request<Question>(`/questions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteQuestion(id: string) {
    return this.request<void>(`/questions/${id}`, {
      method: "DELETE",
    });
  }

  async voteQuestion(id: string, voteType: "up" | "down") {
    return this.request<{ voted: boolean; voteType: string | null }>(`/questions/${id}/vote`, {
      method: "POST",
      body: JSON.stringify({ voteType }),
    });
  }

  async toggleQuestionFollow(id: string) {
    return this.request<{ following: boolean }>(`/questions/${id}/follow`, {
      method: "POST",
    });
  }

  async getRelatedQuestions(id: string, limit?: number) {
    const query = new URLSearchParams();
    if (limit) query.append("limit", limit.toString());
    return this.request<Question[]>(`/questions/${id}/related?${query.toString()}`);
  }

  // Answers
  async getAnswers(questionId: string) {
    return this.request<Answer[]>(`/questions/${questionId}/answers`);
  }

  async createAnswer(questionId: string, data: { body: string; isDraft?: boolean }) {
    return this.request<Answer>(`/questions/${questionId}/answers`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAnswer(id: string, data: Partial<Answer>) {
    return this.request<Answer>(`/answers/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deleteAnswer(id: string) {
    return this.request<void>(`/answers/${id}`, {
      method: "DELETE",
    });
  }

  async voteAnswer(id: string, voteType: "up" | "down") {
    return this.request<{ voted: boolean; voteType: string | null }>(`/answers/${id}/vote`, {
      method: "POST",
      body: JSON.stringify({ voteType }),
    });
  }

  // Comments
  async getComments(answerId: string) {
    return this.request<Comment[]>(`/answers/${answerId}/comments`);
  }

  async createComment(answerId: string, body: string, parentId?: string) {
    return this.request<Comment>(`/answers/${answerId}/comments`, {
      method: "POST",
      body: JSON.stringify({ body, parentId }),
    });
  }

  // Search
  async search(query: string, limit?: number) {
    const params = new URLSearchParams();
    params.append("q", query);
    if (limit) params.append("limit", limit.toString());
    return this.request<Question[]>(`/search?${params.toString()}`);
  }

  // Users
  async getUser(id: string) {
    return this.request<User>(`/users/${id}`);
  }

  async updateUser(id: string, data: Partial<User>) {
    return this.request<User>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async toggleFollow(userId: string) {
    return this.request<{ following: boolean }>(`/users/${userId}/follow`, {
      method: "POST",
    });
  }
}

export const api = new ApiClient();
