function requireVendor(request, response, next) {
  if (request.user?.role !== 'vendor') {
    return response.status(403).json({ message: 'Vendor access is required.' })
  }

  return next()
}

module.exports = requireVendor
