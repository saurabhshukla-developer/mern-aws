import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const productSchema = new Schema({
    name: String,
    description: String,
    price: { type: Number, required: true },
    image: { type: String, required: true },
});

export const Product = mongoose.model('Product', productSchema);