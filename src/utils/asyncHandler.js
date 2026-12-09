export const asyncHandler=(requestHandler)=> {return (req,res,next)=>{
    console.log('reached async handler')
    Promise.resolve(requestHandler(req,res,next)).catch(err=>next(err))
} }

