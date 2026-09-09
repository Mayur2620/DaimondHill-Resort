import pool from '../config/db.js'
import { validateEnquiryInput } from '../utils/validators.js'

export async function createEnquiry(req, res, next) {
  try {
    const { errors, data } = validateEnquiryInput(req.body)

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
      })
    }

    const [result] = await pool.query(
      `INSERT INTO enquiries
        (name, mobile, email, check_in, check_out, guests, interested_in, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.mobile,
        data.email,
        data.checkIn,
        data.checkOut,
        data.guests,
        data.interestedIn,
        data.message,
      ],
    )

    return res.status(201).json({
      success: true,
      message: 'Thank you. Your enquiry has been received.',
      data: { id: result.insertId },
    })
  } catch (error) {
    next(error)
  }
}
