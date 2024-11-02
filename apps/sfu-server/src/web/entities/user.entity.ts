import { Column, Entity, Generated, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Generated('uuid')
  uuid: string

  @Column({ unique: true })
  username: string

  @Column()
  password: string

  @Column({ unique: true, nullable: true })
  email: string

  @Column({ unique: true, nullable: true })
  mobile: string

  @Column({ nullable: true })
  nickname: string

  @Column({ nullable: true })
  avatar: string

  @Column({ default: true })
  status: boolean

  @Column({ default: false })
  isSuper: boolean

  @Column({ default: false })
  isStaff: boolean

  @Column({ default: 0 })
  loginCount: number

  @Column({ default: 0 })
  loginTime: number

  @Column({ nullable: true })
  loginAddr: string

  @Column({ type: 'simple-array', nullable: true })
  allowedRooms: string[]
}
