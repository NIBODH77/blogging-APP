import { eq, desc, and, sql, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import * as schema from "@shared/schema";
import type {
  User,
  InsertUser,
  Post,
  InsertPost,
  Comment,
  InsertComment,
  Reaction,
  InsertReaction,
  Bookmark,
  InsertBookmark,
  Follow,
  InsertFollow,
} from "@shared/schema";

// Configure WebSocket for Neon in Node.js environment
neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;

  // Posts
  getPost(id: string): Promise<Post | undefined>;
  getPostBySlug(slug: string): Promise<Post | undefined>;
  getPosts(options?: { status?: string; authorId?: string; limit?: number }): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;
  incrementPostViews(id: string): Promise<void>;

  // Comments
  getCommentsByPost(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;

  // Reactions
  getReactionsByPost(postId: string): Promise<Reaction[]>;
  getReactionCount(postId: string): Promise<number>;
  getUserReaction(userId: string, postId: string): Promise<Reaction | undefined>;
  createReaction(reaction: InsertReaction): Promise<Reaction>;
  deleteReaction(userId: string, postId: string): Promise<boolean>;

  // Bookmarks
  getUserBookmarks(userId: string): Promise<Post[]>;
  isBookmarked(userId: string, postId: string): Promise<boolean>;
  createBookmark(bookmark: InsertBookmark): Promise<Bookmark>;
  deleteBookmark(userId: string, postId: string): Promise<boolean>;

  // Follows
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  createFollow(follow: InsertFollow): Promise<Follow>;
  deleteFollow(followerId: string, followingId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.username, username)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(schema.users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(schema.users).set(updateData).where(eq(schema.users.id, id)).returning();
    return user;
  }

  // Posts
  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(schema.posts).where(eq(schema.posts.id, id)).limit(1);
    return post;
  }

  async getPostBySlug(slug: string): Promise<Post | undefined> {
    const [post] = await db.select().from(schema.posts).where(eq(schema.posts.slug, slug)).limit(1);
    return post;
  }

  async getPosts(options: { status?: string; authorId?: string; limit?: number } = {}): Promise<Post[]> {
    const { status = "published", authorId, limit = 50 } = options;
    
    let query = db.select().from(schema.posts);
    
    const conditions = [];
    if (status) {
      conditions.push(eq(schema.posts.status, status));
    }
    if (authorId) {
      conditions.push(eq(schema.posts.authorId, authorId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const posts = await query.orderBy(desc(schema.posts.publishedAt)).limit(limit);
    return posts;
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(schema.posts).values(insertPost).returning();
    return post;
  }

  async updatePost(id: string, updateData: Partial<InsertPost>): Promise<Post | undefined> {
    const [post] = await db.update(schema.posts)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(schema.posts.id, id))
      .returning();
    return post;
  }

  async deletePost(id: string): Promise<boolean> {
    const result = await db.delete(schema.posts).where(eq(schema.posts.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async incrementPostViews(id: string): Promise<void> {
    await db.update(schema.posts)
      .set({ viewsCount: sql`${schema.posts.viewsCount} + 1` })
      .where(eq(schema.posts.id, id));
  }

  // Comments
  async getCommentsByPost(postId: string): Promise<Comment[]> {
    const comments = await db.select()
      .from(schema.comments)
      .where(eq(schema.comments.postId, postId))
      .orderBy(desc(schema.comments.createdAt));
    return comments;
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(schema.comments).values(insertComment).returning();
    return comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const result = await db.delete(schema.comments).where(eq(schema.comments.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Reactions
  async getReactionsByPost(postId: string): Promise<Reaction[]> {
    const reactions = await db.select()
      .from(schema.reactions)
      .where(eq(schema.reactions.postId, postId));
    return reactions;
  }

  async getReactionCount(postId: string): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.reactions)
      .where(eq(schema.reactions.postId, postId));
    return result?.count || 0;
  }

  async getUserReaction(userId: string, postId: string): Promise<Reaction | undefined> {
    const [reaction] = await db.select()
      .from(schema.reactions)
      .where(and(
        eq(schema.reactions.userId, userId),
        eq(schema.reactions.postId, postId)
      ))
      .limit(1);
    return reaction;
  }

  async createReaction(insertReaction: InsertReaction): Promise<Reaction> {
    const [reaction] = await db.insert(schema.reactions).values(insertReaction).returning();
    return reaction;
  }

  async deleteReaction(userId: string, postId: string): Promise<boolean> {
    const result = await db.delete(schema.reactions)
      .where(and(
        eq(schema.reactions.userId, userId),
        eq(schema.reactions.postId, postId)
      ));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Bookmarks
  async getUserBookmarks(userId: string): Promise<Post[]> {
    const bookmarkedPosts = await db
      .select({ post: schema.posts })
      .from(schema.bookmarks)
      .innerJoin(schema.posts, eq(schema.bookmarks.postId, schema.posts.id))
      .where(eq(schema.bookmarks.userId, userId))
      .orderBy(desc(schema.bookmarks.createdAt));
    
    return bookmarkedPosts.map(row => row.post);
  }

  async isBookmarked(userId: string, postId: string): Promise<boolean> {
    const [bookmark] = await db.select()
      .from(schema.bookmarks)
      .where(and(
        eq(schema.bookmarks.userId, userId),
        eq(schema.bookmarks.postId, postId)
      ))
      .limit(1);
    return !!bookmark;
  }

  async createBookmark(insertBookmark: InsertBookmark): Promise<Bookmark> {
    const [bookmark] = await db.insert(schema.bookmarks).values(insertBookmark).returning();
    return bookmark;
  }

  async deleteBookmark(userId: string, postId: string): Promise<boolean> {
    const result = await db.delete(schema.bookmarks)
      .where(and(
        eq(schema.bookmarks.userId, userId),
        eq(schema.bookmarks.postId, postId)
      ));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Follows
  async getFollowers(userId: string): Promise<User[]> {
    const followers = await db
      .select({ user: schema.users })
      .from(schema.follows)
      .innerJoin(schema.users, eq(schema.follows.followerId, schema.users.id))
      .where(eq(schema.follows.followingId, userId));
    
    return followers.map(row => row.user);
  }

  async getFollowing(userId: string): Promise<User[]> {
    const following = await db
      .select({ user: schema.users })
      .from(schema.follows)
      .innerJoin(schema.users, eq(schema.follows.followingId, schema.users.id))
      .where(eq(schema.follows.followerId, userId));
    
    return following.map(row => row.user);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db.select()
      .from(schema.follows)
      .where(and(
        eq(schema.follows.followerId, followerId),
        eq(schema.follows.followingId, followingId)
      ))
      .limit(1);
    return !!follow;
  }

  async createFollow(insertFollow: InsertFollow): Promise<Follow> {
    const [follow] = await db.insert(schema.follows).values(insertFollow).returning();
    return follow;
  }

  async deleteFollow(followerId: string, followingId: string): Promise<boolean> {
    const result = await db.delete(schema.follows)
      .where(and(
        eq(schema.follows.followerId, followerId),
        eq(schema.follows.followingId, followingId)
      ));
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export const storage = new DatabaseStorage();
