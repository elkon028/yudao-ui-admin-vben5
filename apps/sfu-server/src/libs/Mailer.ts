import nodemailer from 'nodemailer'

import config from '../config'
import Logger from './Logger'

const logger = new Logger('NodeMailer')

// ####################################################
// EMAIL CONFIG
// ####################################################

const EMAIL_HOST = config.email ? config.email.host : ''
const EMAIL_PORT = config.email ? config.email.port : 0
const EMAIL_USERNAME = config.email ? config.email.username : ''
const EMAIL_PASSWORD = config.email ? config.email.password : ''
const EMAIL_SEND_TO = config.email ? config.email.sendTo : ''
const EMAIL_ALERT = config.email ? config.email.alert : false

if (EMAIL_ALERT && EMAIL_HOST && EMAIL_PORT && EMAIL_USERNAME && EMAIL_PASSWORD && EMAIL_SEND_TO) {
  logger.info('Email', {
    alert: EMAIL_ALERT,
    host: EMAIL_HOST,
    port: EMAIL_PORT,
    username: EMAIL_USERNAME,
    password: EMAIL_PASSWORD,
  })
}

const transport = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  auth: {
    user: EMAIL_USERNAME,
    pass: EMAIL_PASSWORD,
  },
})

// ####################################################
// EMAIL SEND ALERTS AND NOTIFICATIONS
// ####################################################

function sendEmailAlert(event: string, data: KeyValue) {
  if (!EMAIL_ALERT || !EMAIL_HOST || !EMAIL_PORT || !EMAIL_USERNAME || !EMAIL_PASSWORD || !EMAIL_SEND_TO) return

  logger.info('sendEMailAlert', {
    event,
    data,
  })

  let subject = ''
  let body = ''

  switch (event) {
    case 'join': {
      subject = getJoinRoomSubject(data)
      body = getJoinRoomBody(data)
      break
    }
    default: {
      break
    }
  }

  if (subject && body) sendEmail(subject, body)
}

function sendEmail(subject: string, body: string) {
  transport
    .sendMail({
      from: EMAIL_USERNAME,
      to: EMAIL_SEND_TO,
      subject,
      html: body,
    })
    .catch((error) => logger.error(error))
}

// ####################################################
// EMAIL TEMPLATES
// ####################################################

function getJoinRoomSubject(data: KeyValue) {
  const { roomId } = data
  return `MiroTalk SFU - New user Join to Room ${roomId}`
}

function getJoinRoomBody(data: KeyValue) {
  const { peerName, roomId, domain, os, browser } = data

  const currentDataTime = getCurrentDataTime()

  const localDomains = ['localhost', '127.0.0.1']

  const currentDomain = localDomains.some((localDomain) => domain.includes(localDomain))
    ? `${domain}:${config.server.listen.port}`
    : domain

  const roomJoin = `https://${currentDomain}/join/`

  return `
        <h1>New user join</h1>
        <style>
            table {
                font-family: arial, sans-serif;
                border-collapse: collapse;
                width: 100%;
            }
            td {
                border: 1px solid #dddddd;
                text-align: left;
                padding: 8px;
            }
            tr:nth-child(even) {
                background-color: #dddddd;
            }
        </style>
        <table>
            <tr>
                <td>User</td>
                <td>${peerName}</td>
            </tr>
            <tr>
                <td>Os</td>
                <td>${os}</td>
            </tr>
            <tr>
                <td>Browser</td>
                <td>${browser}</td>
            </tr>
            <tr>
                <td>Room</td>
                <td>${roomJoin}${roomId}</td>
            </tr>
            <tr>
                <td>Date, Time</td>
                <td>${currentDataTime}</td>
            </tr>
        </table>
    `
}

// ####################################################
// UTILITY
// ####################################################

function getCurrentDataTime() {
  const currentTime = new Date().toLocaleString('en-US', logger.tzOptions)
  const milliseconds = String(new Date().getMilliseconds()).padStart(3, '0')
  return `${currentTime}:${milliseconds}`
}

export { sendEmailAlert }
