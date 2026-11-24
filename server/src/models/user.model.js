import mongoose,{ Schema } from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const userSchema = new Schema(
    {
        fullName: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        mobileNo: {
            type: Number,
            default: ""
        },
        role: {
            type: String,
            enum: ["admin","seller","customer"],
            default: "customer",
            required: true
        },
        refreshToken: {
            type: String
        }
    },{ timestamps: true }
)

userSchema.pre("save", async function () {
    if(!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password,10);
})

userSchema.methods.isCorrectPassword = async function (password) {
    return await bcrypt.compare(password,this.password)
}

userSchema.methods.getAccessToken = async function () {
    jwt.sign(
        {
            _id: this._id,
            userName: this.userName
        },
            process.env.ACCESS_TOKEN_SECRET_KEY
        ,{
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}

userSchema.methods.getRefreshToken = async function () {
    jwt.sign(
        {
            _id: this._id
        },
            process.env.REFRESH_TOKEN_SECRET_KEY
        ,{
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}

export const User = mongoose.model("User",userSchema)