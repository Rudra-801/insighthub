import mongoose from 'mongoose';

const coverImageSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export default mongoose.model('CoverImage', coverImageSchema);
