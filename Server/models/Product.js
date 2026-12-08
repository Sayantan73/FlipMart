const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    image: { type: String, required: true, trim: true, maxlength: 1000 },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    badge: { type: String, trim: true, maxlength: 40 },
    rating: { type: Number, min: 0, max: 5, default: 4.8 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    section: { type: String, required: true, enum: ['featured', 'fashion', 'mens'] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    active: { type: Boolean, default: true, index: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  },
  { timestamps: true },
)

productSchema.index({ active: 1, section: 1, createdAt: -1 })

module.exports = mongoose.model('Product', productSchema)
