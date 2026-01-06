import "reflect-metadata";
import { DataSource } from "typeorm";
import { InventoryItem } from "./entities/InventoryItem";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL, // From docker-compose
  synchronize: true, // Auto-creates table (Use only for dev/challenges!)
  logging: false,
  entities: [InventoryItem],
});