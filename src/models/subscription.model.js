import mongoose,{Schema} from 'mongoose'


const subsriptionSchema=new mongoose.Schema({
    subscriber:{
        type:Schema.Types.ObjectId, //person who is subscibing
        ref:"User"
    },
    channel:{
        type:Schema.Types.ObjectId,
        ref:"User"  //to whom person is subscribibg
    }
},
{timseStamps:true})

export const subscription=mongoose.model("subscription",subsriptionSchema)