import { registerAs } from '@nestjs/config'

export default registerAs('userAuth', () => ({
  enabled: false,
  locadAuth: false,
  protected: false,
  usersApiEndpoint: 'http://localhost:9000/api/v1/user/isAuth',
  usersApiRoomAllowed: 'http://localhost:9000/api/v1/user/isRoomAllowed',
  usersApiRoomsAllowed: 'http://localhost:9000/api/v1/user/roomsAllowed',
  apiRoomExists: 'http://localhost:9000/api/v1/room/exists',
  usersApiSecretKey: 'mirotalkweb_default_secret',
  users: [
    {
      username: 'elkon',
      password: '1111',
      displayName: 'elkon',
      allowedRooms: ['*'],
    },
  ],
}))
