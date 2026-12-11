// export const asyncHandler=(requestHandler)=> {return (req,res,next)=>{
//     console.log('reached async handler')
//     Promise.resolve(requestHandler(req,res,next)).catch(err=>next(err))
// } }


export const asyncHandler=(requestHandler)=>async(req,res,next)=>{
    try{
        await requestHandler(req,res,next)
    }
    catch(err){
        next(err);
        

    }
}