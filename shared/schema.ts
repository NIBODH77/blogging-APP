import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users Table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name").notNull(),
  username: text("username").notNull().unique(),
  bio: text("bio"),
  headline: text("headline"),
  credentials: text("credentials"),
  expertiseAreas: text("expertise_areas").array(),
  avatarUrl: text("avatar_url"),
  location: text("location"),
  website: text("website"),
  role: text("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastLogin: timestamp("last_login"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Spaces Table (like Quora Spaces - community forums)
export const spaces = pgTable("spaces", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  iconUrl: text("icon_url"),
  coverUrl: text("cover_url"),
  visibility: text("visibility").notNull().default("public"),
  membersCount: integer("members_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSpaceSchema = createInsertSchema(spaces).omit({
  id: true,
  createdAt: true,
  membersCount: true,
});
export type InsertSpace = z.infer<typeof insertSpaceSchema>;
export type Space = typeof spaces.$inferSelect;

// Space Members Table
export const spaceMembers = pgTable("space_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  spaceId: varchar("space_id").notNull().references(() => spaces.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: text("role").notNull().default("member"),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const insertSpaceMemberSchema = createInsertSchema(spaceMembers).omit({
  id: true,
  joinedAt: true,
});
export type InsertSpaceMember = z.infer<typeof insertSpaceMemberSchema>;
export type SpaceMember = typeof spaceMembers.$inferSelect;

// Topics Table
export const topics = pgTable("topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  iconUrl: text("icon_url"),
  followersCount: integer("followers_count").notNull().default(0),
  questionsCount: integer("questions_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTopicSchema = createInsertSchema(topics).omit({
  id: true,
  createdAt: true,
  followersCount: true,
  questionsCount: true,
});
export type InsertTopic = z.infer<typeof insertTopicSchema>;
export type Topic = typeof topics.$inferSelect;

// Topic Followers Table
export const topicFollowers = pgTable("topic_followers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  topicId: varchar("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  followedAt: timestamp("followed_at").notNull().defaultNow(),
});

export const insertTopicFollowerSchema = createInsertSchema(topicFollowers).omit({
  id: true,
  followedAt: true,
});
export type InsertTopicFollower = z.infer<typeof insertTopicFollowerSchema>;
export type TopicFollower = typeof topicFollowers.$inferSelect;

// Questions Table
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  spaceId: varchar("space_id").references(() => spaces.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  body: text("body"),
  status: text("status").notNull().default("published"),
  viewsCount: integer("views_count").notNull().default(0),
  answersCount: integer("answers_count").notNull().default(0),
  upvotesCount: integer("upvotes_count").notNull().default(0),
  downvotesCount: integer("downvotes_count").notNull().default(0),
  followersCount: integer("followers_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  publishedAt: timestamp("published_at"),
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  createdAt: true,
  viewsCount: true,
  answersCount: true,
  upvotesCount: true,
  downvotesCount: true,
  followersCount: true,
});
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questions.$inferSelect;

// Question Topics (many-to-many)
export const questionTopics = pgTable("question_topics", {
  questionId: varchar("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  topicId: varchar("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
}, (table) => ({
  pk: primaryKey({ columns: [table.questionId, table.topicId] }),
}));

export const insertQuestionTopicSchema = createInsertSchema(questionTopics);
export type InsertQuestionTopic = z.infer<typeof insertQuestionTopicSchema>;
export type QuestionTopic = typeof questionTopics.$inferSelect;

// Question Followers
export const questionFollowers = pgTable("question_followers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  followedAt: timestamp("followed_at").notNull().defaultNow(),
});

export const insertQuestionFollowerSchema = createInsertSchema(questionFollowers).omit({
  id: true,
  followedAt: true,
});
export type InsertQuestionFollower = z.infer<typeof insertQuestionFollowerSchema>;
export type QuestionFollower = typeof questionFollowers.$inferSelect;

// Answers Table
export const answers = pgTable("answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id),
  body: text("body").notNull(),
  isDraft: boolean("is_draft").notNull().default(false),
  upvotesCount: integer("upvotes_count").notNull().default(0),
  downvotesCount: integer("downvotes_count").notNull().default(0),
  commentsCount: integer("comments_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  publishedAt: timestamp("published_at"),
});

export const insertAnswerSchema = createInsertSchema(answers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  upvotesCount: true,
  downvotesCount: true,
  commentsCount: true,
});
export type InsertAnswer = z.infer<typeof insertAnswerSchema>;
export type Answer = typeof answers.$inferSelect;

// Question Votes
export const questionVotes = pgTable("question_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  voteType: text("vote_type").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertQuestionVoteSchema = createInsertSchema(questionVotes).omit({
  id: true,
  createdAt: true,
});
export type InsertQuestionVote = z.infer<typeof insertQuestionVoteSchema>;
export type QuestionVote = typeof questionVotes.$inferSelect;

// Answer Votes
export const answerVotes = pgTable("answer_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  answerId: varchar("answer_id").notNull().references(() => answers.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  voteType: text("vote_type").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAnswerVoteSchema = createInsertSchema(answerVotes).omit({
  id: true,
  createdAt: true,
});
export type InsertAnswerVote = z.infer<typeof insertAnswerVoteSchema>;
export type AnswerVote = typeof answerVotes.$inferSelect;

// Comments Table (on answers)
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  answerId: varchar("answer_id").notNull().references(() => answers.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id),
  parentId: varchar("parent_id"),
  body: text("body").notNull(),
  upvotesCount: integer("upvotes_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  upvotesCount: true,
});
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

// User Follows (following other users)
export const userFollows = pgTable("user_follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id),
  followingId: varchar("following_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserFollowSchema = createInsertSchema(userFollows).omit({
  id: true,
  createdAt: true,
});
export type InsertUserFollow = z.infer<typeof insertUserFollowSchema>;
export type UserFollow = typeof userFollows.$inferSelect;

// Extended types with author info
export type QuestionWithAuthor = Question & {
  author: User;
  topics?: Topic[];
  space?: Space | null;
  userVote?: string | null;
  isFollowing?: boolean;
};

export type AnswerWithAuthor = Answer & {
  author: User;
  userVote?: string | null;
};

export type CommentWithAuthor = Comment & {
  author: User;
};

export type SpaceWithOwner = Space & {
  owner: User;
  isMember?: boolean;
};

export type TopicWithFollowStatus = Topic & {
  isFollowing?: boolean;
};
