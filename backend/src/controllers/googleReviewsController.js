import {
  GooglePlacesConfigurationError,
  GooglePlacesRequestError,
  getGooglePlaceReviews,
} from '../services/googlePlacesService.js'
import { googleMapsFallbackUrl } from '../config/googlePlaces.js'

const UNAVAILABLE_MESSAGE = 'Google reviews are temporarily unavailable.'

export async function getGoogleReviews(req, res) {
  try {
    const data = await getGooglePlaceReviews()
    return res.json({ success: true, data })
  } catch (error) {
    if (error instanceof GooglePlacesConfigurationError) {
      return res.status(503).json({
        success: false,
        message: UNAVAILABLE_MESSAGE,
        data: { googleMapsUrl: googleMapsFallbackUrl || null },
      })
    }

    if (error instanceof GooglePlacesRequestError) {
      console.error('[google places request failed]', error.status || 'network error')
      return res.status(502).json({
        success: false,
        message: UNAVAILABLE_MESSAGE,
        data: { googleMapsUrl: googleMapsFallbackUrl || null },
      })
    }

    console.error('[google reviews failed]', error.message)
    return res.status(502).json({
      success: false,
      message: UNAVAILABLE_MESSAGE,
      data: { googleMapsUrl: googleMapsFallbackUrl || null },
    })
  }
}
