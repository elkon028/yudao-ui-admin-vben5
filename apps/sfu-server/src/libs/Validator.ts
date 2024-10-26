import checkXSS from './XSS'

function isValidRoomName(input: null | string) {
  if (typeof input !== 'string') {
    return false
  }
  const room = checkXSS(input)
  return room ? !hasPathTraversal(room) : false
}

function isValidRecFileNameFormat(input: string) {
  if (typeof input !== 'string') {
    return false
  }
  if (!input.startsWith('Rec_') || !input.endsWith('.webm')) {
    return false
  }
  return !hasPathTraversal(input)
}

function hasPathTraversal(input: string) {
  const pathTraversalPattern = /(\.\.(\/|\\))+/
  return pathTraversalPattern.test(input)
}

export { hasPathTraversal, isValidRecFileNameFormat, isValidRoomName }
