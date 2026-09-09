import pool from '../config/db.js'

export async function getDashboardSummary(req, res, next) {
  try {
    const [statusRows] = await pool.query(
      'SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status',
    )

    const counts = { new: 0, contacted: 0, confirmed: 0, closed: 0 }
    let totalEnquiries = 0
    for (const row of statusRows) {
      const count = Number(row.count)
      if (Object.prototype.hasOwnProperty.call(counts, row.status)) {
        counts[row.status] = count
      }
      totalEnquiries += count
    }

    const [todayRows] = await pool.query(
      'SELECT COUNT(*) AS count FROM enquiries WHERE DATE(created_at) = CURDATE()',
    )

    const [bookingStatusRows] = await pool.query(
      'SELECT status, COUNT(*) AS count FROM bookings GROUP BY status',
    )
    let totalBookings = 0
    let pendingBookings = 0
    let confirmedBookings = 0
    for (const row of bookingStatusRows) {
      const count = Number(row.count)
      totalBookings += count
      if (row.status === 'pending') pendingBookings = count
      if (row.status === 'confirmed') confirmedBookings = count
    }

    const [todayBookingRows] = await pool.query(
      'SELECT COUNT(*) AS count FROM bookings WHERE DATE(created_at) = CURDATE()',
    )

    // Derived directly from real confirmed/checked_in bookings — never an
    // invented occupancy figure (see PART 35/36 of the availability phase).
    const [checkInRows] = await pool.query(
      "SELECT COUNT(*) AS count FROM bookings WHERE status IN ('confirmed', 'checked_in') AND check_in = CURDATE()",
    )
    const [checkOutRows] = await pool.query(
      "SELECT COUNT(*) AS count FROM bookings WHERE status IN ('confirmed', 'checked_in') AND check_out = CURDATE()",
    )

    return res.json({
      success: true,
      data: {
        totalEnquiries,
        newEnquiries: counts.new,
        contactedEnquiries: counts.contacted,
        confirmedEnquiries: counts.confirmed,
        closedEnquiries: counts.closed,
        todayEnquiries: Number(todayRows[0].count),
        totalBookings,
        pendingBookings,
        confirmedBookings,
        todayBookings: Number(todayBookingRows[0].count),
        todayCheckIns: Number(checkInRows[0].count),
        todayCheckOuts: Number(checkOutRows[0].count),
      },
    })
  } catch (error) {
    next(error)
  }
}
