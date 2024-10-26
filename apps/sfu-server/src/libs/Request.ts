import axios from 'axios'

import config from '../config'
import Logger from './Logger'

const logger = new Logger('Axios')

const Request = {
  async getPeerGeoLocation(ip: string) {
    const endpoint = config.IPLookup.getEndpoint(ip)
    logger.debug('Get peer geo', { ip, endpoint })
    return axios
      .get(endpoint)
      .then((response) => response.data)
      .catch((error) => logger.error(error))
  },
  async isAuthPeer(username: string, password: string) {
    if (config.host.usersFromDb && config.host.usersApiEndpoint) {
      try {
        // Using either email or username, as the username can also be an email here.
        const response = await axios.post(
          config.host.usersApiEndpoint,
          {
            email: username,
            username,
            password,
            apiSecretKey: config.host.usersApiSecretKey,
          },
          {
            timeout: 5000,
          },
        )
        return response.data && response.data.message === true
      } catch (error: any) {
        logger.error('AXIOS isAuthPeer error', error.message)
        return false
      }
    } else {
      return (
        config.host.users && config.host.users.some((user) => user.username === username && user.password === password)
      )
    }
  },
  async isRoomAllowedForUser(message: string, username: string, room: string) {
    const logData = { message, username, room }

    logger.debug('isRoomAllowedForUser ------>', logData)

    const isOIDCEnabled = config.oidc && config.oidc.enabled

    if (config.host.protected || config.host.userAuth) {
      // Check if allowed room for user from DB...
      if (config.host.usersFromDb && config.host.usersApiRoomAllowed) {
        try {
          // Using either email or username, as the username can also be an email here.
          const response = await axios.post(
            config.host.usersApiRoomAllowed,
            {
              email: username,
              username,
              room,
              api_secret_key: config.host.usersApiSecretKey,
            },
            {
              timeout: 5000,
            },
          )
          logger.debug('AXIOS isRoomAllowedForUser', { room, allowed: true })
          return response.data && response.data.message === true
        } catch (error: any) {
          logger.error('AXIOS isRoomAllowedForUser error', error.message)
          return false
        }
      }

      const isInPresenterLists = config.presenters.list.includes(username)

      if (isInPresenterLists) {
        logger.debug('isRoomAllowedForUser - user in presenters list room allowed', room)
        return true
      }

      const user = config.host.users.find((user) => user.displayName === username || user.username === username)

      if (!isOIDCEnabled && !user) {
        logger.debug('isRoomAllowedForUser - user not found', username)
        return false
      }

      if (
        isOIDCEnabled ||
        !user?.allowedRooms ||
        (user.allowedRooms && (user.allowedRooms.includes('*') || user.allowedRooms.includes(room)))
      ) {
        logger.debug('isRoomAllowedForUser - user room allowed', room)
        return true
      }

      logger.debug('isRoomAllowedForUser - user room not allowed', room)
      return false
    }

    logger.debug('isRoomAllowedForUser - No host protected or user_auth enabled, user room allowed', room)
    return true
  },
}

export default Request
