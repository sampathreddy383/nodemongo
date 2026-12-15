import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import {User} from '../models/user.models.js'
import { uploadonCLoudinary } from "../utils/cloudinary.service.js";
import { ApiResonse } from "../utils/ApiResponse.js";
import jwt from 'jsonwebtoken'



const generateAccessAndRefreshtokens=async(user)=>{

    const {_id}=user
    // console.log(_id,user)
    //     console.log("methods available",Object.keys(user.schema.methods))
    
    try{
        // await User.findById(_id)
        // console.log(user.generateAccessToken,user.generateRefreshToken)
        const accessToken=await user?.generateAccessToken()
        const refreshToken=await user?.generateRefreshToken()

        user.refreshToken=refreshToken
        // console.log(accessToken,refreshToken)
       await user.save({validateBeforeSave:false})

       return {accessToken,refreshToken}

    

    }
    catch(err){
        // console.log("err at generateaccessrefresh",err)
        throw new ApiError(500,"Something went wrong while creating access token")
    }

}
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
   

    // console.log(existingUser,"existinguser")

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

const loginUser=asyncHandler(async(req,res,next)=>{

    //retrieve data from re.body
    //check if user is present in db using email or username
    //passowrd check
    //access and refresh token storage and check
    //send tokens as cookie values not jon values to store in frontend

    const {email,username,password}=req.body
    // console.log(email,username,password)

    if(!(username||email)){
        throw new ApiError(400,"username or email is required")
    }

    const findUser=await User.findOne({
        $or:[{username},{email}]
    })
    
   
    if(!findUser){
        throw new ApiError(404,"No user exists with the credentials")
    }

    const isPasswordvalid=await findUser.isPasswordCorrect(password)

    if(!isPasswordvalid){
        throw new ApiError(404,"Invalid user credentials")
    }

   const {accessToken,refreshToken}= await generateAccessAndRefreshtokens(findUser)
//    console.log("accesstoken",accessToken)
//    console.log("refreshtoken",refreshToken)


   //To use inbuilt methods of a schema, search for the user against id, email or password,then,
   //use select method to pool only required properties ofuser

   //point to remember: We can  not use the inbuilt methods by using an instance of user from above, refer commented code below userdetailstopass
   
   const userdetailstopass=await User.findOne({
    $or:[{username},{email}]
   }).select("-password")
//    findUser.select("-password -refreshToken")

   const options={
    httpOnly:true,
    secure:true,
    sameSite:"strict",
    maxAge:(7*24*60*60*1000)
   }

   return res.status(200)
   .cookie("accessToken",accessToken,options)
   .cookie("refreshToken",refreshToken,options)
   .json(
    new ApiResonse(200,{"user":userdetailstopass,accessToken,refreshToken},"User logged in successfully")
   )



})

const logoutUser=asyncHandler(async (req,res)=>{
    await User.findByIdAndUpdate(req.user._id,{
        $set:{
            refreshToken:undefined
        }
    })
     const options={
    httpOnly:true,
    secure:true,
    sameSite:"strict",
    maxAge:(7*24*60*60*1000)
   }

   res.status(200)
   .clearCookie("accessToken",options)
   .clearCookie("refreshToken",options)
   .json(new ApiResonse(200,{},"Logout Successful"))


}
)

const refreshAccessToken=asyncHandler(async (req,res)=>{
    try{
        const incomingrefreshtoken=req.cookies.refreshToken||req.body.refreshToken
    if(!incomingrefreshtoken){
        throw new ApiError(401,"Unauthorized request, No refresh Token passed from client")
    }
    
    const decodedtoken=jwt.verify(incomingrefreshtoken,process.env.REFRESH_TOKEN_SECRET)


    const findUser=await User.findById(decodedtoken?._id)
    if(!findUser){
        throw new ApiError(401,"Invalid refresh Token")
    }

    if(incomingrefreshToken!==findUser.refreshToken){
        throw new ApiError(401,"Refresh Token is expired or used")
    }
    const options={
    httpOnly:true,
    secure:true,
    sameSite:"strict",
    maxAge:(7*24*60*60*1000)
   }
    const {accessToken,refreshToken}=await generateAccessAndRefreshtokens(findUser._id)

    res.status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResonse(200,{refreshToken,accessToken},"Access token refreshed")
    )
    }
    catch(err){
        console.log(err)
        throw new ApiError(401,err?.message||"Invalid incoming refresh token")
    }
    

})

const changeCurrentPassword=asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword}=req.body
    const user=await User.findById(req.user?._id)
    const ispasswordcorrect=await user.isPasswordCorrect(oldPassword)
    if(!ispasswordcorrect){
        throw new ApiError(400,"invalid password")
    }
    user.password=newPassword
    await user.save({validateBeforeSave:false})

    return res.status(200).json({
        message:"Password updated"
    })
    
})

const getCurrentUser=asyncHandler(async(req,res)=>{
    return res.status(200).json(
        new ApiResonse(200,req.user,"current user fetchedd successfully")
    )
})

const updateAccountDetails=asyncHandler(async(req,res)=>{
    const {fullname,email}=req.body
    if(!fullname||!email){
        throw  new ApiError(400,"All fields are required")
    }

   const user= await User.findByIdAndUpdate(req.user?._id,{
        $set:{
            fullname,email
        }
    }).select("-password -refreshToken")

    return res.status(200).json(new ApiResonse(200,user,"Account details updated successfully"))
})

const updateuseravatar=asyncHandler(async(req,res)=>{
    const avatarpath=req.file?.path
    if(!avatarpath){
        throw new ApiError(400,"Avatar file not uploaded")
    }
    const avatarfromcloudinary=await uploadonCLoudinary(avatarpath)
    if(!avatarfromcloudinary.url){
        throw new ApiError(400,"Error while uploading file")
    }
    
    const user=await User.findByIdAndUpdate(req.user?._id,{
        $set:{avatar:avatarfromcloudinary.url},
    },{returnDocument:"after"}).select("-password -refreshToken")


    res.status(200).json(new ApiResonse(200,user,"Avatar updated successfully"))

})

const updateusercoverimage=asyncHandler(async(req,res)=>{
    const coverimagepath=req.file?.path
    if(!coverimagepath){
        throw new ApiError(400,"Coverimage file not uploaded")
    }
    const coverimagefromcloudinary=await uploadonCLoudinary(coverimagepath)
    if(!coverimagefromcloudinary.url){
        throw new ApiError(400,"Error while uploading file")
    }
     
    await User.findByIdAndUpdate(req.user?._id,{
        $set:{coverimage:coverimagefromcloudinary.url},
    },{returnDocument:"after"}).select("-password -refreshToken")


    res.status(200).json(new ApiResonse(200,user,"Coverimage updated successfully"))
})


const getUserChannelProfile=asyncHandler(async(req,res)=>{
    const {username}=req.params
    if(!username?.trim()){
        throw new Error(new ApiError(400,"username incorrect"))
    }

    const channeldetails=await User.aggregate([
        {
        $match:{
            username:username?.toLowerCase()
        },
    },
    {
        $lookup:{
            from :"subscriptions",
            localField:"_id",
            foreignField:"channel",          
            as:"subcsribers"
        }
    },
    {
        $lookup:{
            from :"subscriptions",
            localField:"_id",
            foreignField:"subscriber",
            as:"subscribedTo"
        }
    },
    {
        $addFields:{
            subscribersCount:{
                $size:"$subscribers"
            },
            channelsubscribedToCount:{
                $size:"$subscribedTo"
            },
            isSubscribed:{
                $cond:{
                    if:{$in:[req.user?._id,"$subscribers.subscriber"]},
                    then:true,
                    else:false
                }
            }
        }
    },
    {
        $project:{
            fullName:1,
            username:1,
            avatar:1,
            coverimage:1,
            isSubscribed:1,
            subscribersCount:1,
            channelsubscribedToCount:1,
            email:1
        }
    }
    

])
console.log(channeldetails)

if(!channeldetails?.length){
    throw new ApiError(404,"Channel does not exist")
}

res.status(200).json(new ApiResonse(200,channeldetails[0],"user channel fetched"))

})


const getWatchHistory=asyncHandler(async(req,res)=>{

    const user=await User.aggregate([
        {
            $match:{
                _id:new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField:"watchhistory",
                foreignField:"_id",
                as:"watchHistory",
                pipeline:[
                    {
                        $lookup:{
                            from:"users",
                            localField:"owner",
                            foreignField:"_id",
                            as:"owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullname:1,
                                        username:1,
                                        avatar:1
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields:{
                            owner:{
                                $first:"owner"
                            }
                        }
                    }
                ]
            }
        }
    ])

    return res.status(200).json(
        new ApiResonse(200,user[0].watchHistory,"Watch History fetched successfully")
    )
})







export {registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateuseravatar,
    updateusercoverimage,
    getUserChannelProfile,
    getWatchHistory
}