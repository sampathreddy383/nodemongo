import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from 'jsonwebtoken'
import { ApiError } from "../utils/ApiErrors.js";

export const verifyJwt=asyncHandler( async(req,res,next)=>{
  try {
    console.log(req.cookies,"req.cookies")
    console.log(req.cookies.header)
     let tokenfromclient= req.cookies?.accessToken||req.header("Authorization")?.replace("Bearer ","")
      if(!tokenfromclient){
          throw new ApiError(401,"Unauthorized request")
      }
  
  
     let decodedtoken= jwt.verify(tokenfromclient,process.env.ACCESS_TOKEN_SECRET)
     console.log(decodedtoken)
  
     let user=await User.findById(decodedtoken._id).select("-password -refreshToken")
      if(!user){
          throw new ApiError(401,"Invalid access token")
      }
      req.user=user
      next()
  } catch (error) {
    throw new ApiError(401,error?.message||"Invalid access token")
    
  }
})

