import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from "typeorm";

@Entity()
export class InventoryItem {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  name!: string;

  @Column({ default: 0 })
  quantity!: number;

  @Column({ default: 5 })
  threshold!: number;

  @UpdateDateColumn()
  updatedAt!: Date;
}