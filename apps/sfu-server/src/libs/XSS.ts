import DOMPurify from 'dompurify'
import he from 'he'
import { JSDOM } from 'jsdom'

import Logger from './Logger'

// Initialize DOMPurify with jsdom
const window = new JSDOM('').window
const purify = DOMPurify(window)

const logger = new Logger('Xss')

// Configure DOMPurify
purify.setConfig({
  ALLOWED_TAGS: ['a', 'img', 'div', 'span', 'svg', 'g', 'p'], // Allow specific tags
  ALLOWED_ATTR: ['href', 'src', 'title', 'id', 'class', 'target'], // Allow specific attributes
  ALLOWED_URI_REGEXP: /^(?!data:|javascript:|vbscript:|file:|view-source:).*/, // Disallow dangerous URIs
})

// Clean problematic attributes
function cleanAttributes(node: Element) {
  if (node.nodeType === window.Node.ELEMENT_NODE) {
    // Remove dangerous attributes
    const dangerousAttributes = ['onerror', 'onclick', 'onload', 'onmouseover', 'onfocus', 'onchange', 'oninput']
    dangerousAttributes.forEach((attr) => {
      if (node.hasAttribute(attr)) {
        node.removeAttribute(attr)
      }
    })

    // Handle special cases for 'data:' URIs
    const src = node.getAttribute('src')
    if (src && src.startsWith('data:')) {
      node.removeAttribute('src')
    }

    // Remove unsafe 'style' attributes
    if (node.hasAttribute('style')) {
      const style = node.getAttribute('style')!
      if (style.includes('javascript:') || style.includes('data:')) {
        node.removeAttribute('style')
      }
    }

    // Remove 'title' attribute if it contains dangerous content
    if (node.hasAttribute('title')) {
      const title = node.getAttribute('title')!
      if (title.includes('javascript:') || title.includes('data:') || title.includes('onerror')) {
        node.removeAttribute('title')
      }
    }
  }
}

// Hook to clean specific attributes that can cause XSS
purify.addHook('beforeSanitizeAttributes', cleanAttributes)

// Main function to check and sanitize data
const checkXSS = (dataObject: any) => {
  try {
    return sanitizeData(dataObject)
  } catch (error) {
    logger.error('Sanitization error:', error)
    return dataObject
  }
}

function needsDecoding(str: string) {
  const urlEncodedPattern = /%[0-9A-F]{2}/gi
  return urlEncodedPattern.test(str)
}

// Recursively sanitize data based on its type
function sanitizeData(data: any): any {
  if (typeof data === 'string') {
    // Decode HTML entities and URL encoded content
    const decodedData = needsDecoding(data) ? he.decode(decodeURIComponent(data)) : he.decode(data)
    return purify.sanitize(decodedData)
  }

  if (Array.isArray(data)) {
    return data.map((d) => sanitizeData(d))
  }

  if (data && typeof data === 'object') {
    return sanitizeObject(data)
  }

  return data
}

// Sanitize object properties
function sanitizeObject(obj: KeyValue) {
  return Object.keys(obj).reduce((acc: KeyValue, key: string) => {
    acc[key] = sanitizeData(obj[key])
    return acc
  }, {})
}

export default checkXSS
