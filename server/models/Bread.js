import mongoose from "mongoose";

const breadSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 60,
        },

        price: {
            type: Number,
            min: 0,
            default: 0,
        },

        status: {
            type: String,
            enum: ["plain", "sweet"],
            default: "plain",
        },

        inStock: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Bread", breadSchema);