import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateToken, authenticateToken, optionalAuth, type AuthRequest } from "./auth";
import bcrypt from "bcryptjs";
import { insertUserSchema, insertSpaceSchema, insertTopicSchema, insertQuestionSchema, insertAnswerSchema, insertCommentSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ==================== AUTH ROUTES ====================
  
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      const token = generateToken(user.id);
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

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = generateToken(user.id);
      await storage.updateUser(user.id, { lastLogin: new Date() } as any);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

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

  // ==================== SPACES ROUTES ====================

  app.get("/api/spaces", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { limit = "50" } = req.query;
      const spaces = await storage.getSpaces({ limit: parseInt(limit as string) });
      
      if (req.userId) {
        const spacesWithMembership = await Promise.all(
          spaces.map(async (space) => ({
            ...space,
            isMember: await storage.isSpaceMember(space.id, req.userId!)
          }))
        );
        return res.json(spacesWithMembership);
      }
      
      res.json(spaces);
    } catch (error) {
      console.error("Get spaces error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/spaces/:slug", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const space = await storage.getSpaceBySlug(req.params.slug);
      if (!space) {
        return res.status(404).json({ error: "Space not found" });
      }

      let isMember = false;
      if (req.userId) {
        isMember = await storage.isSpaceMember(space.id, req.userId);
      }

      res.json({ ...space, isMember });
    } catch (error) {
      console.error("Get space error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/spaces", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertSpaceSchema.parse({
        ...req.body,
        ownerId: req.userId,
        slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      });

      const space = await storage.createSpace(validatedData);
      res.status(201).json(space);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Create space error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/spaces/:id/join", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const isMember = await storage.isSpaceMember(req.params.id, req.userId!);
      if (isMember) {
        return res.status(400).json({ error: "Already a member" });
      }
      await storage.joinSpace(req.params.id, req.userId!);
      res.json({ joined: true });
    } catch (error) {
      console.error("Join space error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/spaces/:id/leave", authenticateToken, async (req: AuthRequest, res) => {
    try {
      await storage.leaveSpace(req.params.id, req.userId!);
      res.json({ left: true });
    } catch (error) {
      console.error("Leave space error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== TOPICS ROUTES ====================

  app.get("/api/topics", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { limit = "50" } = req.query;
      const topics = await storage.getTopics({ limit: parseInt(limit as string) });
      
      if (req.userId) {
        const topicsWithFollow = await Promise.all(
          topics.map(async (topic) => ({
            ...topic,
            isFollowing: await storage.isFollowingTopic(topic.id, req.userId!)
          }))
        );
        return res.json(topicsWithFollow);
      }
      
      res.json(topics);
    } catch (error) {
      console.error("Get topics error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/topics/:slug", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const topic = await storage.getTopicBySlug(req.params.slug);
      if (!topic) {
        return res.status(404).json({ error: "Topic not found" });
      }

      let isFollowing = false;
      if (req.userId) {
        isFollowing = await storage.isFollowingTopic(topic.id, req.userId);
      }

      res.json({ ...topic, isFollowing });
    } catch (error) {
      console.error("Get topic error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/topics", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertTopicSchema.parse({
        ...req.body,
        slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      });

      const topic = await storage.createTopic(validatedData);
      res.status(201).json(topic);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Create topic error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/topics/:id/follow", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const isFollowing = await storage.isFollowingTopic(req.params.id, req.userId!);
      if (isFollowing) {
        await storage.unfollowTopic(req.params.id, req.userId!);
        res.json({ following: false });
      } else {
        await storage.followTopic(req.params.id, req.userId!);
        res.json({ following: true });
      }
    } catch (error) {
      console.error("Toggle topic follow error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== QUESTIONS ROUTES ====================

  app.get("/api/questions", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { spaceId, topicId, authorId, limit = "50" } = req.query;
      
      const questions = await storage.getQuestions({
        spaceId: spaceId as string | undefined,
        topicId: topicId as string | undefined,
        authorId: authorId as string | undefined,
        limit: parseInt(limit as string),
        userId: req.userId,
      });

      res.json(questions);
    } catch (error) {
      console.error("Get questions error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/feed", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { limit = "50" } = req.query;
      const questions = await storage.getFeedQuestions(req.userId!, parseInt(limit as string));
      res.json(questions);
    } catch (error) {
      console.error("Get feed error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/questions/:slug", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const question = await storage.getQuestionBySlug(req.params.slug);
      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      await storage.incrementQuestionViews(question.id);

      let userVote = null;
      let isFollowing = false;
      if (req.userId) {
        const vote = await storage.getQuestionVote(question.id, req.userId);
        userVote = vote?.voteType || null;
        isFollowing = await storage.isFollowingQuestion(question.id, req.userId);
      }

      res.json({ ...question, userVote, isFollowing });
    } catch (error) {
      console.error("Get question error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/questions", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { topicIds, ...questionData } = req.body;
      
      const slug = questionData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") + "-" + Date.now().toString(36);

      const validatedData = insertQuestionSchema.parse({
        ...questionData,
        authorId: req.userId,
        slug,
        status: "published",
        publishedAt: new Date(),
      });

      const question = await storage.createQuestion(validatedData, topicIds || []);
      res.status(201).json(question);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Create question error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/questions/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const question = await storage.getQuestion(req.params.id);
      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      if (question.authorId !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const updatedQuestion = await storage.updateQuestion(req.params.id, req.body);
      res.json(updatedQuestion);
    } catch (error) {
      console.error("Update question error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/questions/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const question = await storage.getQuestion(req.params.id);
      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      if (question.authorId !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      await storage.deleteQuestion(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete question error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/questions/:id/vote", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { voteType } = req.body;
      if (!["up", "down"].includes(voteType)) {
        return res.status(400).json({ error: "Invalid vote type" });
      }

      const existingVote = await storage.getQuestionVote(req.params.id, req.userId!);
      
      if (existingVote && existingVote.voteType === voteType) {
        await storage.removeQuestionVote(req.params.id, req.userId!);
        res.json({ voted: false, voteType: null });
      } else {
        await storage.voteQuestion(req.params.id, req.userId!, voteType);
        res.json({ voted: true, voteType });
      }
    } catch (error) {
      console.error("Vote question error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/questions/:id/follow", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const isFollowing = await storage.isFollowingQuestion(req.params.id, req.userId!);
      if (isFollowing) {
        await storage.unfollowQuestion(req.params.id, req.userId!);
        res.json({ following: false });
      } else {
        await storage.followQuestion(req.params.id, req.userId!);
        res.json({ following: true });
      }
    } catch (error) {
      console.error("Toggle question follow error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/questions/:id/related", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { limit = "5" } = req.query;
      const relatedQuestions = await storage.getRelatedQuestions(req.params.id, parseInt(limit as string));
      res.json(relatedQuestions);
    } catch (error) {
      console.error("Get related questions error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== ANSWERS ROUTES ====================

  app.get("/api/questions/:questionId/answers", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const answers = await storage.getAnswersByQuestion(req.params.questionId, req.userId);
      res.json(answers);
    } catch (error) {
      console.error("Get answers error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/questions/:questionId/answers", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertAnswerSchema.parse({
        ...req.body,
        questionId: req.params.questionId,
        authorId: req.userId,
        isDraft: req.body.isDraft || false,
      });

      const answer = await storage.createAnswer(validatedData);
      res.status(201).json(answer);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromZodError(error).message });
      }
      console.error("Create answer error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.patch("/api/answers/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const answer = await storage.getAnswer(req.params.id);
      if (!answer) {
        return res.status(404).json({ error: "Answer not found" });
      }

      if (answer.authorId !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const updatedAnswer = await storage.updateAnswer(req.params.id, req.body);
      res.json(updatedAnswer);
    } catch (error) {
      console.error("Update answer error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/answers/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const answer = await storage.getAnswer(req.params.id);
      if (!answer) {
        return res.status(404).json({ error: "Answer not found" });
      }

      if (answer.authorId !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      await storage.deleteAnswer(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete answer error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/answers/:id/vote", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { voteType } = req.body;
      if (!["up", "down"].includes(voteType)) {
        return res.status(400).json({ error: "Invalid vote type" });
      }

      const existingVote = await storage.getAnswerVote(req.params.id, req.userId!);
      
      if (existingVote && existingVote.voteType === voteType) {
        await storage.removeAnswerVote(req.params.id, req.userId!);
        res.json({ voted: false, voteType: null });
      } else {
        await storage.voteAnswer(req.params.id, req.userId!, voteType);
        res.json({ voted: true, voteType });
      }
    } catch (error) {
      console.error("Vote answer error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== COMMENTS ROUTES ====================

  app.get("/api/answers/:answerId/comments", async (req, res) => {
    try {
      const comments = await storage.getCommentsByAnswer(req.params.answerId);
      res.json(comments);
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/answers/:answerId/comments", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertCommentSchema.parse({
        ...req.body,
        answerId: req.params.answerId,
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

  // ==================== SEARCH ROUTES ====================

  app.get("/api/search", optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { q, limit = "20" } = req.query;
      if (!q || typeof q !== "string") {
        return res.status(400).json({ error: "Search query required" });
      }

      const questions = await storage.searchQuestions(q, parseInt(limit as string));
      res.json(questions);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== USER ROUTES ====================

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
        isFollowing = await storage.isFollowingUser(req.userId, user.id);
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

  app.patch("/api/users/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      if (req.params.id !== req.userId) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const updatedUser = await storage.updateUser(req.params.id, req.body);
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password: _, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/users/:id/follow", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const followingId = req.params.id;
      const followerId = req.userId!;

      if (followerId === followingId) {
        return res.status(400).json({ error: "Cannot follow yourself" });
      }

      const isFollowing = await storage.isFollowingUser(followerId, followingId);
      
      if (isFollowing) {
        await storage.unfollowUser(followerId, followingId);
        res.json({ following: false });
      } else {
        await storage.followUser(followerId, followingId);
        res.json({ following: true });
      }
    } catch (error) {
      console.error("Toggle follow error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return httpServer;
}
