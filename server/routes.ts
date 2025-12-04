import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateToken, authenticateToken, optionalAuth, type AuthRequest } from "./auth";
import bcrypt from "bcryptjs";
import { insertUserSchema, insertPostSchema, insertCommentSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ==================== AUTH ROUTES ====================
  
  // Signup
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Generate token
      const token = generateToken(user.id);

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Signup error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate token
      const token = generateToken(user.id);

      // Update last login
      await storage.updateUser(user.id, { lastLogin: new Date() } as any);

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get current user
  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== POST ROUTES ====================

  // Get all posts (public)
  app.get("/api/posts", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { status = "published", authorId, limit = "50" } = req.query;
      
      const posts = await storage.getPosts({
        status: status as string,
        authorId: authorId as string | undefined,
        limit: parseInt(limit as string),
      });

      // Get author details for each post
      const postsWithAuthors = await Promise.all(
        posts.map(async (post) => {
          const author = await storage.getUser(post.authorId);
          const reactionCount = await storage.getReactionCount(post.id);
          const comments = await storage.getCommentsByPost(post.id);
          
          let userReacted = false;
          if (req.userId) {
            const reaction = await storage.getUserReaction(req.userId, post.id);
            userReacted = !!reaction;
          }

          return {
            ...post,
            author: author ? {
              id: author.id,
              displayName: author.displayName,
              username: author.username,
              avatarUrl: author.avatarUrl,
            } : null,
            likes: reactionCount,
            comments: comments.length,
            userReacted,
          };
        })
      );

      res.json(postsWithAuthors);
    } catch (error) {
      console.error("Get posts error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get single post
  app.get("/api/posts/:id", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      // Increment views
      await storage.incrementPostViews(post.id);

      // Get author
      const author = await storage.getUser(post.authorId);
      const reactionCount = await storage.getReactionCount(post.id);
      const comments = await storage.getCommentsByPost(post.id);
      
      let userReacted = false;
      let isBookmarked = false;
      if (req.userId) {
        const reaction = await storage.getUserReaction(req.userId, post.id);
        userReacted = !!reaction;
        isBookmarked = await storage.isBookmarked(req.userId, post.id);
      }

      res.json({
        ...post,
        author: author ? {
          id: author.id,
          displayName: author.displayName,
          username: author.username,
          avatarUrl: author.avatarUrl,
          bio: author.bio,
        } : null,
        likes: reactionCount,
        comments: comments.length,
        userReacted,
        isBookmarked,
      });
    } catch (error) {
      console.error("Get post error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create post (authenticated)
  app.post("/api/posts", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertPostSchema.parse({
        ...req.body,
        authorId: req.userId,
      });

      // Generate slug from title if not provided
      if (!validatedData.slug) {
        validatedData.slug = validatedData.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }

      const post = await storage.createPost(validatedData);
      res.status(201).json(post);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Create post error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update post (authenticated)
  app.patch("/api/posts/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      // Check ownership
      if (post.authorId !== req.userId) {
        return res.status(403).json({ error: "Not authorized to update this post" });
      }

      const updatedPost = await storage.updatePost(req.params.id, req.body);
      res.json(updatedPost);
    } catch (error) {
      console.error("Update post error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Delete post (authenticated)
  app.delete("/api/posts/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      // Check ownership
      if (post.authorId !== req.userId) {
        return res.status(403).json({ error: "Not authorized to delete this post" });
      }

      await storage.deletePost(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete post error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== COMMENT ROUTES ====================

  // Get comments for a post
  app.get("/api/posts/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getCommentsByPost(req.params.id);
      
      const commentsWithAuthors = await Promise.all(
        comments.map(async (comment) => {
          const author = await storage.getUser(comment.authorId);
          return {
            ...comment,
            author: author ? {
              id: author.id,
              displayName: author.displayName,
              username: author.username,
              avatarUrl: author.avatarUrl,
            } : null,
          };
        })
      );

      res.json(commentsWithAuthors);
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create comment (authenticated)
  app.post("/api/posts/:id/comments", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertCommentSchema.parse({
        ...req.body,
        postId: req.params.id,
        authorId: req.userId,
      });

      const comment = await storage.createComment(validatedData);
      res.status(201).json(comment);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Create comment error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== REACTION ROUTES ====================

  // Toggle reaction (authenticated)
  app.post("/api/posts/:id/react", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.userId!;

      // Check if already reacted
      const existing = await storage.getUserReaction(userId, postId);
      
      if (existing) {
        // Remove reaction
        await storage.deleteReaction(userId, postId);
        res.json({ reacted: false });
      } else {
        // Add reaction
        await storage.createReaction({ userId, postId, reactionType: "like" });
        res.json({ reacted: true });
      }
    } catch (error) {
      console.error("Toggle reaction error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== BOOKMARK ROUTES ====================

  // Get user bookmarks (authenticated)
  app.get("/api/bookmarks", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookmarks = await storage.getUserBookmarks(req.userId!);
      res.json(bookmarks);
    } catch (error) {
      console.error("Get bookmarks error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Toggle bookmark (authenticated)
  app.post("/api/posts/:id/bookmark", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const postId = req.params.id;
      const userId = req.userId!;

      const isBookmarked = await storage.isBookmarked(userId, postId);
      
      if (isBookmarked) {
        await storage.deleteBookmark(userId, postId);
        res.json({ bookmarked: false });
      } else {
        await storage.createBookmark({ userId, postId });
        res.json({ bookmarked: true });
      }
    } catch (error) {
      console.error("Toggle bookmark error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== FOLLOW ROUTES ====================

  // Toggle follow (authenticated)
  app.post("/api/users/:id/follow", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const followingId = req.params.id;
      const followerId = req.userId!;

      if (followerId === followingId) {
        return res.status(400).json({ error: "Cannot follow yourself" });
      }

      const isFollowing = await storage.isFollowing(followerId, followingId);
      
      if (isFollowing) {
        await storage.deleteFollow(followerId, followingId);
        res.json({ following: false });
      } else {
        await storage.createFollow({ followerId, followingId });
        res.json({ following: true });
      }
    } catch (error) {
      console.error("Toggle follow error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get user profile
  app.get("/api/users/:id", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const followers = await storage.getFollowers(user.id);
      const following = await storage.getFollowing(user.id);
      
      let isFollowing = false;
      if (req.userId && req.userId !== user.id) {
        isFollowing = await storage.isFollowing(req.userId, user.id);
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json({
        ...userWithoutPassword,
        followersCount: followers.length,
        followingCount: following.length,
        isFollowing,
      });
    } catch (error) {
      console.error("Get user profile error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return httpServer;
}
