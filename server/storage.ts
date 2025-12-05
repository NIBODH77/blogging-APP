import { eq, desc, and, sql, or, ilike, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import * as schema from "@shared/schema";
import type {
  User,
  InsertUser,
  Space,
  InsertSpace,
  SpaceMember,
  InsertSpaceMember,
  Topic,
  InsertTopic,
  TopicFollower,
  InsertTopicFollower,
  Question,
  InsertQuestion,
  QuestionFollower,
  InsertQuestionFollower,
  Answer,
  InsertAnswer,
  QuestionVote,
  InsertQuestionVote,
  AnswerVote,
  InsertAnswerVote,
  Comment,
  InsertComment,
  UserFollow,
  InsertUserFollow,
  QuestionWithAuthor,
  AnswerWithAuthor,
  CommentWithAuthor,
  SpaceWithOwner,
  TopicWithFollowStatus,
} from "@shared/schema";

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

  // Spaces
  getSpace(id: string): Promise<Space | undefined>;
  getSpaceBySlug(slug: string): Promise<SpaceWithOwner | undefined>;
  getSpaces(options?: { limit?: number }): Promise<SpaceWithOwner[]>;
  getUserSpaces(userId: string): Promise<Space[]>;
  createSpace(space: InsertSpace): Promise<Space>;
  updateSpace(id: string, space: Partial<InsertSpace>): Promise<Space | undefined>;
  deleteSpace(id: string): Promise<boolean>;
  joinSpace(spaceId: string, userId: string): Promise<SpaceMember>;
  leaveSpace(spaceId: string, userId: string): Promise<boolean>;
  isSpaceMember(spaceId: string, userId: string): Promise<boolean>;
  getSpaceMembers(spaceId: string): Promise<User[]>;

  // Topics
  getTopic(id: string): Promise<Topic | undefined>;
  getTopicBySlug(slug: string): Promise<Topic | undefined>;
  getTopics(options?: { limit?: number }): Promise<Topic[]>;
  createTopic(topic: InsertTopic): Promise<Topic>;
  followTopic(topicId: string, userId: string): Promise<TopicFollower>;
  unfollowTopic(topicId: string, userId: string): Promise<boolean>;
  isFollowingTopic(topicId: string, userId: string): Promise<boolean>;
  getUserFollowedTopics(userId: string): Promise<Topic[]>;

  // Questions
  getQuestion(id: string): Promise<Question | undefined>;
  getQuestionBySlug(slug: string): Promise<QuestionWithAuthor | undefined>;
  getQuestions(options?: { spaceId?: string; topicId?: string; authorId?: string; limit?: number; userId?: string }): Promise<QuestionWithAuthor[]>;
  getFeedQuestions(userId: string, limit?: number): Promise<QuestionWithAuthor[]>;
  createQuestion(question: InsertQuestion, topicIds?: string[]): Promise<Question>;
  updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question | undefined>;
  deleteQuestion(id: string): Promise<boolean>;
  incrementQuestionViews(id: string): Promise<void>;
  followQuestion(questionId: string, userId: string): Promise<QuestionFollower>;
  unfollowQuestion(questionId: string, userId: string): Promise<boolean>;
  isFollowingQuestion(questionId: string, userId: string): Promise<boolean>;
  getRelatedQuestions(questionId: string, limit?: number): Promise<QuestionWithAuthor[]>;
  searchQuestions(query: string, limit?: number): Promise<QuestionWithAuthor[]>;

  // Question Votes
  getQuestionVote(questionId: string, userId: string): Promise<QuestionVote | undefined>;
  voteQuestion(questionId: string, userId: string, voteType: string): Promise<QuestionVote>;
  removeQuestionVote(questionId: string, userId: string): Promise<boolean>;

  // Answers
  getAnswer(id: string): Promise<Answer | undefined>;
  getAnswersByQuestion(questionId: string, userId?: string): Promise<AnswerWithAuthor[]>;
  createAnswer(answer: InsertAnswer): Promise<Answer>;
  updateAnswer(id: string, answer: Partial<InsertAnswer>): Promise<Answer | undefined>;
  deleteAnswer(id: string): Promise<boolean>;

  // Answer Votes
  getAnswerVote(answerId: string, userId: string): Promise<AnswerVote | undefined>;
  voteAnswer(answerId: string, userId: string, voteType: string): Promise<AnswerVote>;
  removeAnswerVote(answerId: string, userId: string): Promise<boolean>;

  // Comments
  getCommentsByAnswer(answerId: string): Promise<CommentWithAuthor[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;

  // User Follows
  getFollowers(userId: string): Promise<User[]>;
  getFollowing(userId: string): Promise<User[]>;
  isFollowingUser(followerId: string, followingId: string): Promise<boolean>;
  followUser(followerId: string, followingId: string): Promise<UserFollow>;
  unfollowUser(followerId: string, followingId: string): Promise<boolean>;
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

  // Spaces
  async getSpace(id: string): Promise<Space | undefined> {
    const [space] = await db.select().from(schema.spaces).where(eq(schema.spaces.id, id)).limit(1);
    return space;
  }

  async getSpaceBySlug(slug: string): Promise<SpaceWithOwner | undefined> {
    const [result] = await db
      .select()
      .from(schema.spaces)
      .innerJoin(schema.users, eq(schema.spaces.ownerId, schema.users.id))
      .where(eq(schema.spaces.slug, slug))
      .limit(1);
    
    if (!result) return undefined;
    return { ...result.spaces, owner: result.users };
  }

  async getSpaces(options: { limit?: number } = {}): Promise<SpaceWithOwner[]> {
    const { limit = 50 } = options;
    const results = await db
      .select()
      .from(schema.spaces)
      .innerJoin(schema.users, eq(schema.spaces.ownerId, schema.users.id))
      .orderBy(desc(schema.spaces.membersCount))
      .limit(limit);
    
    return results.map(r => ({ ...r.spaces, owner: r.users }));
  }

  async getUserSpaces(userId: string): Promise<Space[]> {
    const results = await db
      .select({ space: schema.spaces })
      .from(schema.spaceMembers)
      .innerJoin(schema.spaces, eq(schema.spaceMembers.spaceId, schema.spaces.id))
      .where(eq(schema.spaceMembers.userId, userId));
    
    return results.map(r => r.space);
  }

  async createSpace(insertSpace: InsertSpace): Promise<Space> {
    const [space] = await db.insert(schema.spaces).values(insertSpace).returning();
    await db.insert(schema.spaceMembers).values({
      spaceId: space.id,
      userId: insertSpace.ownerId,
      role: "admin"
    });
    await db.update(schema.spaces)
      .set({ membersCount: sql`${schema.spaces.membersCount} + 1` })
      .where(eq(schema.spaces.id, space.id));
    return space;
  }

  async updateSpace(id: string, updateData: Partial<InsertSpace>): Promise<Space | undefined> {
    const [space] = await db.update(schema.spaces).set(updateData).where(eq(schema.spaces.id, id)).returning();
    return space;
  }

  async deleteSpace(id: string): Promise<boolean> {
    const result = await db.delete(schema.spaces).where(eq(schema.spaces.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async joinSpace(spaceId: string, userId: string): Promise<SpaceMember> {
    const [member] = await db.insert(schema.spaceMembers)
      .values({ spaceId, userId, role: "member" })
      .returning();
    await db.update(schema.spaces)
      .set({ membersCount: sql`${schema.spaces.membersCount} + 1` })
      .where(eq(schema.spaces.id, spaceId));
    return member;
  }

  async leaveSpace(spaceId: string, userId: string): Promise<boolean> {
    const result = await db.delete(schema.spaceMembers)
      .where(and(eq(schema.spaceMembers.spaceId, spaceId), eq(schema.spaceMembers.userId, userId)));
    if (result.rowCount && result.rowCount > 0) {
      await db.update(schema.spaces)
        .set({ membersCount: sql`${schema.spaces.membersCount} - 1` })
        .where(eq(schema.spaces.id, spaceId));
      return true;
    }
    return false;
  }

  async isSpaceMember(spaceId: string, userId: string): Promise<boolean> {
    const [member] = await db.select()
      .from(schema.spaceMembers)
      .where(and(eq(schema.spaceMembers.spaceId, spaceId), eq(schema.spaceMembers.userId, userId)))
      .limit(1);
    return !!member;
  }

  async getSpaceMembers(spaceId: string): Promise<User[]> {
    const results = await db
      .select({ user: schema.users })
      .from(schema.spaceMembers)
      .innerJoin(schema.users, eq(schema.spaceMembers.userId, schema.users.id))
      .where(eq(schema.spaceMembers.spaceId, spaceId));
    return results.map(r => r.user);
  }

  // Topics
  async getTopic(id: string): Promise<Topic | undefined> {
    const [topic] = await db.select().from(schema.topics).where(eq(schema.topics.id, id)).limit(1);
    return topic;
  }

  async getTopicBySlug(slug: string): Promise<Topic | undefined> {
    const [topic] = await db.select().from(schema.topics).where(eq(schema.topics.slug, slug)).limit(1);
    return topic;
  }

  async getTopics(options: { limit?: number } = {}): Promise<Topic[]> {
    const { limit = 50 } = options;
    return db.select().from(schema.topics).orderBy(desc(schema.topics.questionsCount)).limit(limit);
  }

  async createTopic(insertTopic: InsertTopic): Promise<Topic> {
    const [topic] = await db.insert(schema.topics).values(insertTopic).returning();
    return topic;
  }

  async followTopic(topicId: string, userId: string): Promise<TopicFollower> {
    const [follower] = await db.insert(schema.topicFollowers)
      .values({ topicId, userId })
      .returning();
    await db.update(schema.topics)
      .set({ followersCount: sql`${schema.topics.followersCount} + 1` })
      .where(eq(schema.topics.id, topicId));
    return follower;
  }

  async unfollowTopic(topicId: string, userId: string): Promise<boolean> {
    const result = await db.delete(schema.topicFollowers)
      .where(and(eq(schema.topicFollowers.topicId, topicId), eq(schema.topicFollowers.userId, userId)));
    if (result.rowCount && result.rowCount > 0) {
      await db.update(schema.topics)
        .set({ followersCount: sql`${schema.topics.followersCount} - 1` })
        .where(eq(schema.topics.id, topicId));
      return true;
    }
    return false;
  }

  async isFollowingTopic(topicId: string, userId: string): Promise<boolean> {
    const [follower] = await db.select()
      .from(schema.topicFollowers)
      .where(and(eq(schema.topicFollowers.topicId, topicId), eq(schema.topicFollowers.userId, userId)))
      .limit(1);
    return !!follower;
  }

  async getUserFollowedTopics(userId: string): Promise<Topic[]> {
    const results = await db
      .select({ topic: schema.topics })
      .from(schema.topicFollowers)
      .innerJoin(schema.topics, eq(schema.topicFollowers.topicId, schema.topics.id))
      .where(eq(schema.topicFollowers.userId, userId));
    return results.map(r => r.topic);
  }

  // Questions
  async getQuestion(id: string): Promise<Question | undefined> {
    const [question] = await db.select().from(schema.questions).where(eq(schema.questions.id, id)).limit(1);
    return question;
  }

  async getQuestionBySlug(slug: string): Promise<QuestionWithAuthor | undefined> {
    const [result] = await db
      .select()
      .from(schema.questions)
      .innerJoin(schema.users, eq(schema.questions.authorId, schema.users.id))
      .leftJoin(schema.spaces, eq(schema.questions.spaceId, schema.spaces.id))
      .where(eq(schema.questions.slug, slug))
      .limit(1);
    
    if (!result) return undefined;

    const topicResults = await db
      .select({ topic: schema.topics })
      .from(schema.questionTopics)
      .innerJoin(schema.topics, eq(schema.questionTopics.topicId, schema.topics.id))
      .where(eq(schema.questionTopics.questionId, result.questions.id));

    return {
      ...result.questions,
      author: result.users,
      space: result.spaces || null,
      topics: topicResults.map(t => t.topic)
    };
  }

  async getQuestions(options: { spaceId?: string; topicId?: string; authorId?: string; limit?: number; userId?: string } = {}): Promise<QuestionWithAuthor[]> {
    const { spaceId, topicId, authorId, limit = 50, userId } = options;
    
    let baseQuery = db
      .select()
      .from(schema.questions)
      .innerJoin(schema.users, eq(schema.questions.authorId, schema.users.id))
      .leftJoin(schema.spaces, eq(schema.questions.spaceId, schema.spaces.id));

    const conditions = [eq(schema.questions.status, "published")];
    
    if (spaceId) conditions.push(eq(schema.questions.spaceId, spaceId));
    if (authorId) conditions.push(eq(schema.questions.authorId, authorId));
    
    if (topicId) {
      const questionIds = await db
        .select({ questionId: schema.questionTopics.questionId })
        .from(schema.questionTopics)
        .where(eq(schema.questionTopics.topicId, topicId));
      
      if (questionIds.length > 0) {
        conditions.push(inArray(schema.questions.id, questionIds.map(q => q.questionId)));
      } else {
        return [];
      }
    }

    const results = await baseQuery
      .where(and(...conditions))
      .orderBy(desc(schema.questions.createdAt))
      .limit(limit);

    const questionsWithAuthors: QuestionWithAuthor[] = [];
    
    for (const result of results) {
      const topicResults = await db
        .select({ topic: schema.topics })
        .from(schema.questionTopics)
        .innerJoin(schema.topics, eq(schema.questionTopics.topicId, schema.topics.id))
        .where(eq(schema.questionTopics.questionId, result.questions.id));

      let userVote: string | null = null;
      if (userId) {
        const [vote] = await db.select()
          .from(schema.questionVotes)
          .where(and(eq(schema.questionVotes.questionId, result.questions.id), eq(schema.questionVotes.userId, userId)))
          .limit(1);
        userVote = vote?.voteType || null;
      }

      questionsWithAuthors.push({
        ...result.questions,
        author: result.users,
        space: result.spaces || null,
        topics: topicResults.map(t => t.topic),
        userVote
      });
    }

    return questionsWithAuthors;
  }

  async getFeedQuestions(userId: string, limit: number = 50): Promise<QuestionWithAuthor[]> {
    const followedTopics = await this.getUserFollowedTopics(userId);
    const followedSpaces = await this.getUserSpaces(userId);
    
    if (followedTopics.length === 0 && followedSpaces.length === 0) {
      return this.getQuestions({ limit, userId });
    }

    const topicIds = followedTopics.map(t => t.id);
    const spaceIds = followedSpaces.map(s => s.id);

    let questionIds: string[] = [];
    
    if (topicIds.length > 0) {
      const topicQuestions = await db
        .select({ questionId: schema.questionTopics.questionId })
        .from(schema.questionTopics)
        .where(inArray(schema.questionTopics.topicId, topicIds));
      questionIds = topicQuestions.map(q => q.questionId);
    }

    const conditions = [eq(schema.questions.status, "published")];
    
    const orConditions = [];
    if (questionIds.length > 0) {
      orConditions.push(inArray(schema.questions.id, questionIds));
    }
    if (spaceIds.length > 0) {
      orConditions.push(inArray(schema.questions.spaceId, spaceIds));
    }
    
    if (orConditions.length > 0) {
      conditions.push(or(...orConditions)!);
    }

    const results = await db
      .select()
      .from(schema.questions)
      .innerJoin(schema.users, eq(schema.questions.authorId, schema.users.id))
      .leftJoin(schema.spaces, eq(schema.questions.spaceId, schema.spaces.id))
      .where(and(...conditions))
      .orderBy(desc(schema.questions.createdAt))
      .limit(limit);

    const questionsWithAuthors: QuestionWithAuthor[] = [];
    
    for (const result of results) {
      const topicResults = await db
        .select({ topic: schema.topics })
        .from(schema.questionTopics)
        .innerJoin(schema.topics, eq(schema.questionTopics.topicId, schema.topics.id))
        .where(eq(schema.questionTopics.questionId, result.questions.id));

      const [vote] = await db.select()
        .from(schema.questionVotes)
        .where(and(eq(schema.questionVotes.questionId, result.questions.id), eq(schema.questionVotes.userId, userId)))
        .limit(1);

      questionsWithAuthors.push({
        ...result.questions,
        author: result.users,
        space: result.spaces || null,
        topics: topicResults.map(t => t.topic),
        userVote: vote?.voteType || null
      });
    }

    return questionsWithAuthors;
  }

  async createQuestion(insertQuestion: InsertQuestion, topicIds: string[] = []): Promise<Question> {
    const [question] = await db.insert(schema.questions).values({
      ...insertQuestion,
      publishedAt: insertQuestion.status === "published" ? new Date() : null
    }).returning();

    if (topicIds.length > 0) {
      await db.insert(schema.questionTopics).values(
        topicIds.map(topicId => ({ questionId: question.id, topicId }))
      );
      for (const topicId of topicIds) {
        await db.update(schema.topics)
          .set({ questionsCount: sql`${schema.topics.questionsCount} + 1` })
          .where(eq(schema.topics.id, topicId));
      }
    }

    return question;
  }

  async updateQuestion(id: string, updateData: Partial<InsertQuestion>): Promise<Question | undefined> {
    const [question] = await db.update(schema.questions).set(updateData).where(eq(schema.questions.id, id)).returning();
    return question;
  }

  async deleteQuestion(id: string): Promise<boolean> {
    const result = await db.delete(schema.questions).where(eq(schema.questions.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async incrementQuestionViews(id: string): Promise<void> {
    await db.update(schema.questions)
      .set({ viewsCount: sql`${schema.questions.viewsCount} + 1` })
      .where(eq(schema.questions.id, id));
  }

  async followQuestion(questionId: string, userId: string): Promise<QuestionFollower> {
    const [follower] = await db.insert(schema.questionFollowers)
      .values({ questionId, userId })
      .returning();
    await db.update(schema.questions)
      .set({ followersCount: sql`${schema.questions.followersCount} + 1` })
      .where(eq(schema.questions.id, questionId));
    return follower;
  }

  async unfollowQuestion(questionId: string, userId: string): Promise<boolean> {
    const result = await db.delete(schema.questionFollowers)
      .where(and(eq(schema.questionFollowers.questionId, questionId), eq(schema.questionFollowers.userId, userId)));
    if (result.rowCount && result.rowCount > 0) {
      await db.update(schema.questions)
        .set({ followersCount: sql`${schema.questions.followersCount} - 1` })
        .where(eq(schema.questions.id, questionId));
      return true;
    }
    return false;
  }

  async isFollowingQuestion(questionId: string, userId: string): Promise<boolean> {
    const [follower] = await db.select()
      .from(schema.questionFollowers)
      .where(and(eq(schema.questionFollowers.questionId, questionId), eq(schema.questionFollowers.userId, userId)))
      .limit(1);
    return !!follower;
  }

  async getRelatedQuestions(questionId: string, limit: number = 5): Promise<QuestionWithAuthor[]> {
    const topicIds = await db
      .select({ topicId: schema.questionTopics.topicId })
      .from(schema.questionTopics)
      .where(eq(schema.questionTopics.questionId, questionId));

    if (topicIds.length === 0) {
      return this.getQuestions({ limit });
    }

    const relatedQuestionIds = await db
      .select({ questionId: schema.questionTopics.questionId })
      .from(schema.questionTopics)
      .where(and(
        inArray(schema.questionTopics.topicId, topicIds.map(t => t.topicId)),
        sql`${schema.questionTopics.questionId} != ${questionId}`
      ));

    if (relatedQuestionIds.length === 0) {
      return [];
    }

    const results = await db
      .select()
      .from(schema.questions)
      .innerJoin(schema.users, eq(schema.questions.authorId, schema.users.id))
      .leftJoin(schema.spaces, eq(schema.questions.spaceId, schema.spaces.id))
      .where(and(
        inArray(schema.questions.id, relatedQuestionIds.map(q => q.questionId)),
        eq(schema.questions.status, "published")
      ))
      .orderBy(desc(schema.questions.upvotesCount))
      .limit(limit);

    return results.map(result => ({
      ...result.questions,
      author: result.users,
      space: result.spaces || null
    }));
  }

  async searchQuestions(query: string, limit: number = 20): Promise<QuestionWithAuthor[]> {
    const results = await db
      .select()
      .from(schema.questions)
      .innerJoin(schema.users, eq(schema.questions.authorId, schema.users.id))
      .leftJoin(schema.spaces, eq(schema.questions.spaceId, schema.spaces.id))
      .where(and(
        eq(schema.questions.status, "published"),
        or(
          ilike(schema.questions.title, `%${query}%`),
          ilike(schema.questions.body, `%${query}%`)
        )
      ))
      .orderBy(desc(schema.questions.upvotesCount))
      .limit(limit);

    return results.map(result => ({
      ...result.questions,
      author: result.users,
      space: result.spaces || null
    }));
  }

  // Question Votes
  async getQuestionVote(questionId: string, userId: string): Promise<QuestionVote | undefined> {
    const [vote] = await db.select()
      .from(schema.questionVotes)
      .where(and(eq(schema.questionVotes.questionId, questionId), eq(schema.questionVotes.userId, userId)))
      .limit(1);
    return vote;
  }

  async voteQuestion(questionId: string, userId: string, voteType: string): Promise<QuestionVote> {
    const existingVote = await this.getQuestionVote(questionId, userId);
    
    if (existingVote) {
      if (existingVote.voteType === voteType) {
        return existingVote;
      }
      
      await db.delete(schema.questionVotes)
        .where(and(eq(schema.questionVotes.questionId, questionId), eq(schema.questionVotes.userId, userId)));
      
      if (existingVote.voteType === "up") {
        await db.update(schema.questions)
          .set({ upvotesCount: sql`${schema.questions.upvotesCount} - 1` })
          .where(eq(schema.questions.id, questionId));
      } else {
        await db.update(schema.questions)
          .set({ downvotesCount: sql`${schema.questions.downvotesCount} - 1` })
          .where(eq(schema.questions.id, questionId));
      }
    }

    const [vote] = await db.insert(schema.questionVotes)
      .values({ questionId, userId, voteType })
      .returning();

    if (voteType === "up") {
      await db.update(schema.questions)
        .set({ upvotesCount: sql`${schema.questions.upvotesCount} + 1` })
        .where(eq(schema.questions.id, questionId));
    } else {
      await db.update(schema.questions)
        .set({ downvotesCount: sql`${schema.questions.downvotesCount} + 1` })
        .where(eq(schema.questions.id, questionId));
    }

    return vote;
  }

  async removeQuestionVote(questionId: string, userId: string): Promise<boolean> {
    const existingVote = await this.getQuestionVote(questionId, userId);
    if (!existingVote) return false;

    const result = await db.delete(schema.questionVotes)
      .where(and(eq(schema.questionVotes.questionId, questionId), eq(schema.questionVotes.userId, userId)));

    if (existingVote.voteType === "up") {
      await db.update(schema.questions)
        .set({ upvotesCount: sql`${schema.questions.upvotesCount} - 1` })
        .where(eq(schema.questions.id, questionId));
    } else {
      await db.update(schema.questions)
        .set({ downvotesCount: sql`${schema.questions.downvotesCount} - 1` })
        .where(eq(schema.questions.id, questionId));
    }

    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Answers
  async getAnswer(id: string): Promise<Answer | undefined> {
    const [answer] = await db.select().from(schema.answers).where(eq(schema.answers.id, id)).limit(1);
    return answer;
  }

  async getAnswersByQuestion(questionId: string, userId?: string): Promise<AnswerWithAuthor[]> {
    const results = await db
      .select()
      .from(schema.answers)
      .innerJoin(schema.users, eq(schema.answers.authorId, schema.users.id))
      .where(and(eq(schema.answers.questionId, questionId), eq(schema.answers.isDraft, false)))
      .orderBy(desc(schema.answers.upvotesCount));

    const answersWithAuthors: AnswerWithAuthor[] = [];
    
    for (const result of results) {
      let userVote: string | null = null;
      if (userId) {
        const [vote] = await db.select()
          .from(schema.answerVotes)
          .where(and(eq(schema.answerVotes.answerId, result.answers.id), eq(schema.answerVotes.userId, userId)))
          .limit(1);
        userVote = vote?.voteType || null;
      }

      answersWithAuthors.push({
        ...result.answers,
        author: result.users,
        userVote
      });
    }

    return answersWithAuthors;
  }

  async createAnswer(insertAnswer: InsertAnswer): Promise<Answer> {
    const [answer] = await db.insert(schema.answers).values({
      ...insertAnswer,
      publishedAt: !insertAnswer.isDraft ? new Date() : null
    }).returning();

    if (!insertAnswer.isDraft) {
      await db.update(schema.questions)
        .set({ answersCount: sql`${schema.questions.answersCount} + 1` })
        .where(eq(schema.questions.id, insertAnswer.questionId));
    }

    return answer;
  }

  async updateAnswer(id: string, updateData: Partial<InsertAnswer>): Promise<Answer | undefined> {
    const [answer] = await db.update(schema.answers)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(schema.answers.id, id))
      .returning();
    return answer;
  }

  async deleteAnswer(id: string): Promise<boolean> {
    const answer = await this.getAnswer(id);
    if (!answer) return false;

    const result = await db.delete(schema.answers).where(eq(schema.answers.id, id));
    
    if (result.rowCount && result.rowCount > 0 && !answer.isDraft) {
      await db.update(schema.questions)
        .set({ answersCount: sql`${schema.questions.answersCount} - 1` })
        .where(eq(schema.questions.id, answer.questionId));
    }

    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Answer Votes
  async getAnswerVote(answerId: string, userId: string): Promise<AnswerVote | undefined> {
    const [vote] = await db.select()
      .from(schema.answerVotes)
      .where(and(eq(schema.answerVotes.answerId, answerId), eq(schema.answerVotes.userId, userId)))
      .limit(1);
    return vote;
  }

  async voteAnswer(answerId: string, userId: string, voteType: string): Promise<AnswerVote> {
    const existingVote = await this.getAnswerVote(answerId, userId);
    
    if (existingVote) {
      if (existingVote.voteType === voteType) {
        return existingVote;
      }
      
      await db.delete(schema.answerVotes)
        .where(and(eq(schema.answerVotes.answerId, answerId), eq(schema.answerVotes.userId, userId)));
      
      if (existingVote.voteType === "up") {
        await db.update(schema.answers)
          .set({ upvotesCount: sql`${schema.answers.upvotesCount} - 1` })
          .where(eq(schema.answers.id, answerId));
      } else {
        await db.update(schema.answers)
          .set({ downvotesCount: sql`${schema.answers.downvotesCount} - 1` })
          .where(eq(schema.answers.id, answerId));
      }
    }

    const [vote] = await db.insert(schema.answerVotes)
      .values({ answerId, userId, voteType })
      .returning();

    if (voteType === "up") {
      await db.update(schema.answers)
        .set({ upvotesCount: sql`${schema.answers.upvotesCount} + 1` })
        .where(eq(schema.answers.id, answerId));
    } else {
      await db.update(schema.answers)
        .set({ downvotesCount: sql`${schema.answers.downvotesCount} + 1` })
        .where(eq(schema.answers.id, answerId));
    }

    return vote;
  }

  async removeAnswerVote(answerId: string, userId: string): Promise<boolean> {
    const existingVote = await this.getAnswerVote(answerId, userId);
    if (!existingVote) return false;

    const result = await db.delete(schema.answerVotes)
      .where(and(eq(schema.answerVotes.answerId, answerId), eq(schema.answerVotes.userId, userId)));

    if (existingVote.voteType === "up") {
      await db.update(schema.answers)
        .set({ upvotesCount: sql`${schema.answers.upvotesCount} - 1` })
        .where(eq(schema.answers.id, answerId));
    } else {
      await db.update(schema.answers)
        .set({ downvotesCount: sql`${schema.answers.downvotesCount} - 1` })
        .where(eq(schema.answers.id, answerId));
    }

    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Comments
  async getCommentsByAnswer(answerId: string): Promise<CommentWithAuthor[]> {
    const results = await db
      .select()
      .from(schema.comments)
      .innerJoin(schema.users, eq(schema.comments.authorId, schema.users.id))
      .where(eq(schema.comments.answerId, answerId))
      .orderBy(desc(schema.comments.createdAt));

    return results.map(result => ({
      ...result.comments,
      author: result.users
    }));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(schema.comments).values(insertComment).returning();
    await db.update(schema.answers)
      .set({ commentsCount: sql`${schema.answers.commentsCount} + 1` })
      .where(eq(schema.answers.id, insertComment.answerId));
    return comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    const [comment] = await db.select().from(schema.comments).where(eq(schema.comments.id, id)).limit(1);
    if (!comment) return false;

    const result = await db.delete(schema.comments).where(eq(schema.comments.id, id));
    
    if (result.rowCount && result.rowCount > 0) {
      await db.update(schema.answers)
        .set({ commentsCount: sql`${schema.answers.commentsCount} - 1` })
        .where(eq(schema.answers.id, comment.answerId));
    }

    return result.rowCount ? result.rowCount > 0 : false;
  }

  // User Follows
  async getFollowers(userId: string): Promise<User[]> {
    const results = await db
      .select({ user: schema.users })
      .from(schema.userFollows)
      .innerJoin(schema.users, eq(schema.userFollows.followerId, schema.users.id))
      .where(eq(schema.userFollows.followingId, userId));
    return results.map(r => r.user);
  }

  async getFollowing(userId: string): Promise<User[]> {
    const results = await db
      .select({ user: schema.users })
      .from(schema.userFollows)
      .innerJoin(schema.users, eq(schema.userFollows.followingId, schema.users.id))
      .where(eq(schema.userFollows.followerId, userId));
    return results.map(r => r.user);
  }

  async isFollowingUser(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db.select()
      .from(schema.userFollows)
      .where(and(eq(schema.userFollows.followerId, followerId), eq(schema.userFollows.followingId, followingId)))
      .limit(1);
    return !!follow;
  }

  async followUser(followerId: string, followingId: string): Promise<UserFollow> {
    const [follow] = await db.insert(schema.userFollows)
      .values({ followerId, followingId })
      .returning();
    return follow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<boolean> {
    const result = await db.delete(schema.userFollows)
      .where(and(eq(schema.userFollows.followerId, followerId), eq(schema.userFollows.followingId, followingId)));
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export const storage = new DatabaseStorage();
