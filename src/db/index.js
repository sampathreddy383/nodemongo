import mongoose from 'mongoose'
import { DB_name } from '../constants.js'

export const connectDB=async ()=>{

    try{
       const connectionInstance= await mongoose.connect(`${process.env.MONGODB_URL}/${DB_name}`)
        console.log("Mongoose DB connected",connectionInstance.models)
        }
    catch(err){
        console.log("Mongo error connection s",err)
        process.exit(1)
    }
}