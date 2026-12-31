import {sqliteTable,text,integer,primaryKey} from "drizzle-orm/sqlite-core"
export const rooms=sqliteTable('rooms',{
 id:text().primaryKey(),owner:text().notNull(),editor:text(),viewer:text(),rev:integer().notNull(),body:text().notNull(),previous:text(),stamp:integer().notNull()
})
export const events=sqliteTable('events',{id:text().primaryKey(),room:text().notNull().unique(),inventory:text().notNull(),name:text().notNull(),live:integer().notNull()})
export const claims=sqliteTable('claims',{event:text().notNull(),seat:text().notNull(),receipt:text().notNull()},t=>[primaryKey({columns:[t.event,t.seat]})])
