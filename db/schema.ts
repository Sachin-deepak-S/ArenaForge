import {sqliteTable,text,integer,primaryKey,index,check} from "drizzle-orm/sqlite-core"
import {sql} from 'drizzle-orm'
export const rooms=sqliteTable('rooms',{
 id:text().primaryKey(),owner:text().notNull(),editor:text(),viewer:text(),rev:integer().notNull(),body:text().notNull(),previous:text(),stamp:integer().notNull()
})
export const events=sqliteTable('events',{id:text().primaryKey(),room:text().notNull().unique(),inventory:text().notNull(),name:text().notNull(),live:integer().notNull()})
export const claims=sqliteTable('claims',{event:text().notNull(),seat:text().notNull(),receipt:text().notNull()},t=>[primaryKey({columns:[t.event,t.seat]})])
export const rateLimits=sqliteTable('rate_limits',{identity:text().notNull(),bucket:text().notNull(),window:integer().notNull(),expires:integer().notNull(),count:integer().notNull().default(1)},t=>[primaryKey({columns:[t.identity,t.bucket,t.window]}),index("rate_limits_expires").on(t.expires)])
export const feedback=sqliteTable('feedback',{id:text().primaryKey(),category:text().notNull(),rating:integer(),subject:text().notNull(),message:text().notNull(),email:text(),status:text().notNull().default('new'),createdAt:integer('created_at').notNull()},t=>[index('feedback_created').on(t.createdAt),check('feedback_category',sql`${t.category} IN ('review','bug','feature','contact','privacy')`),check('feedback_rating',sql`${t.rating} BETWEEN 1 AND 5`),check('feedback_status',sql`${t.status} IN ('new','reviewed','resolved')`)])
