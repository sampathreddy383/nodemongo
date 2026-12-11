import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import {User} from '../models/user.models.js'
import { uploadonCLoudinary } from "../utils/cloudinary.service.js";
import { ApiResonse } from "../utils/ApiResponse.js";

const registerUser=asyncHandler(async (req,res)=>{
     //get user details from frontend
     //validation of details- not empty and inline with db rules set
     //check if already exists against email, username
     //check for images,check for avatar
     //upload the avatar,image to cloudinary
     //create user object, create user in db
     //remove password and arefresh tokenfrom response
     //check for user creation 
     //return response
     const {username,email,fullname,password}=req.body

    //  console.log(username,password,fullname,email)
    //  if(fullName.trim().length==0){
    //     throw new ApiError(400,"fullName is required and cannot be empty",)
    //  }

    //advanced way to check conditions
    if([username,password,fullname,email].some(field=>field?.trim()==="")){
        throw new ApiError(400,"All fields are required")
    }

    const existingUser= await User.findOne({
        $or:[{username},{email}]
    })
    // console.log(existingUser)

    if(existingUser){
        throw new ApiError(409,"User with email or password already exists")
    }
    
    const avatarlocalPath=req.files?.avatar?.[0]?.path;
    const coverImagepath=req.files?.coverimage?.[0]?.path||"";

//readable equivalent for coverimage check
/*
    let coverImagepath
    if(req.files&&Array.isArray(req.files.avatar)&&req.files.avatar.length>0&&req.files.avatar[0].path){
        coverImagepath=req.files.avatar.coverimage[0].path

    }
        */

    // console.log(avatarlocalPath,coverImagepath)
    if(!avatarlocalPath){
        throw new ApiError(400,"Avatar is required")
    }
    const avatar=await uploadonCLoudinary(avatarlocalPath)
    const coverimage=await uploadonCLoudinary(coverImagepath)
if(!avatar){
    throw new ApiError(400,"Avatar file is required")
}

const UserData={
    username:username.toLowerCase(),
    avatar:avatar.url,
    coverimage:coverimage?.url||'',
    fullname,
    password,
    email


}
const user=await User.create(UserData)

const usercreationcheck=await User.findById(user._id).select(
    "-password -refreshToken"
)
if(!usercreationcheck){
    throw new Error("500","Something went wrong while registering user")
}
return res.status(201).json(
    new ApiResonse(200,usercreationcheck,"user created successfully")
)
})





export {registerUser}