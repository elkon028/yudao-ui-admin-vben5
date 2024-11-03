import { Column, Entity, Generated, PrimaryGeneratedColumn } from 'typeorm'
import { Exclude } from 'class-transformer'

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Generated('uuid')
  uuid: string

  @Column({ unique: true, length: 30 })
  username: string

  @Column({ length: 255 })
  @Exclude()
  password: string

  @Column({ length: 255 })
  @Exclude()
  salt: string

  @Column({ unique: true, nullable: true, length: 60 })
  email: string

  @Column({ unique: true, nullable: true, length: 30 })
  mobile: string

  @Column({ nullable: true, length: 30 })
  nickname: string

  @Column({ nullable: true, length: 255 })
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

  @Column({ nullable: true, length: 30 })
  loginAddr: string

  @Column({ type: 'simple-array', nullable: true })
  allowedRooms: string[]
}
