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
  avatarUrl?: string | null;
  location?: string | null;
  website?: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string | null;
}

export interface Post {
  id: string;
  authorId: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  status: string;
  category?: string | null;
  tags?: string[] | null;
  readingTime?: number | null;
  viewsCount: number;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string | null;
    bio?: string | null;
  };
  likes: number;
  comments: number;
  userReacted?: boolean;
  isBookmarked?: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  parentId?: string | null;
  content: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string | null;
  };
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

  // Posts
  async getPosts(params?: { status?: string; authorId?: string; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.status) query.append("status", params.status);
    if (params?.authorId) query.append("authorId", params.authorId);
    if (params?.limit) query.append("limit", params.limit.toString());
    
    return this.request<Post[]>(`/posts?${query.toString()}`);
  }

  async getPost(id: string) {
    return this.request<Post>(`/posts/${id}`);
  }

  async createPost(data: {
    title: string;
    content: string;
    excerpt?: string;
    featuredImage?: string;
    status?: string;
    category?: string;
    tags?: string[];
    slug?: string;
    readingTime?: number;
  }) {
    return this.request<Post>("/posts", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updatePost(id: string, data: Partial<Post>) {
    return this.request<Post>(`/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async deletePost(id: string) {
    return this.request<void>(`/posts/${id}`, {
      method: "DELETE",
    });
  }

  // Reactions
  async toggleReaction(postId: string) {
    return this.request<{ reacted: boolean }>(`/posts/${postId}/react`, {
      method: "POST",
    });
  }

  // Bookmarks
  async getBookmarks() {
    return this.request<Post[]>("/bookmarks");
  }

  async toggleBookmark(postId: string) {
    return this.request<{ bookmarked: boolean }>(`/posts/${postId}/bookmark`, {
      method: "POST",
    });
  }

  // Comments
  async getComments(postId: string) {
    return this.request<Comment[]>(`/posts/${postId}/comments`);
  }

  async createComment(postId: string, content: string, parentId?: string) {
    return this.request<Comment>(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content, parentId }),
    });
  }

  // Users
  async getUser(id: string) {
    return this.request<User & { followersCount: number; followingCount: number; isFollowing: boolean }>(`/users/${id}`);
  }

  async toggleFollow(userId: string) {
    return this.request<{ following: boolean }>(`/users/${userId}/follow`, {
      method: "POST",
    });
  }
}

export const api = new ApiClient();
