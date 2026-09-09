import { v2 as cloudinary } from 'cloudinary'

const DEFAULT_STAY_FOLDER = 'diamond-hill-resort/stays'
const DEFAULT_GALLERY_FOLDER = 'diamond-hill-resort/gallery'
const DEFAULT_EXPERIENCE_FOLDER = 'diamond-hill-resort/experiences'
const DEFAULT_DINING_FOLDER = 'diamond-hill-resort/dining'
const DEFAULT_SITE_FOLDER = 'diamond-hill-resort/site'
const DEFAULT_PACKAGE_FOLDER = 'diamond-hill-resort/packages'

function normalizeFolder(value, fallback) {
  return (value || fallback).replace(/^\/+|\/+$/g, '')
}

export const cloudinaryFolders = {
  stays: normalizeFolder(process.env.CLOUDINARY_STAY_FOLDER, DEFAULT_STAY_FOLDER),
  gallery: normalizeFolder(process.env.CLOUDINARY_GALLERY_FOLDER, DEFAULT_GALLERY_FOLDER),
  experiences: normalizeFolder(process.env.CLOUDINARY_EXPERIENCE_FOLDER, DEFAULT_EXPERIENCE_FOLDER),
  dining: normalizeFolder(process.env.CLOUDINARY_DINING_FOLDER, DEFAULT_DINING_FOLDER),
  site: normalizeFolder(process.env.CLOUDINARY_SITE_FOLDER, DEFAULT_SITE_FOLDER),
  packages: normalizeFolder(process.env.CLOUDINARY_PACKAGE_FOLDER, DEFAULT_PACKAGE_FOLDER),
}

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  )
}

// Configuration is intentionally conditional. The API can still run its
// database-backed features while Cloudinary credentials are being set up.
if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
}

export function isManagedCloudinaryPublicId(publicId) {
  if (typeof publicId !== 'string' || !publicId) return false
  return Object.values(cloudinaryFolders).some((folder) => publicId.startsWith(`${folder}/`))
}

export default cloudinary
