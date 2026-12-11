// import { v2 as cloudinary } from 'cloudinary';

// (async function() {

//     // Configuration
//     cloudinary.config({ 
//         cloud_name: 'yxjkzgap', 
//         api_key: '674478897318511', 
//         api_secret: '<your_api_secret>' // Click 'View API Keys' above to copy your API secret
//     });
    
//     // Upload an image
//      const uploadResult = await cloudinary.uploader
//        .upload(
//            'https://res.cloudinary.com/demo/image/upload/getting-started/shoes.jpg', {
//                public_id: 'shoes',
//            }
//        )
//        .catch((error) => {
//            console.log(error);
//        });
    
//     console.log(uploadResult);
    
//     // Optimize delivery by resizing and applying auto-format and auto-quality
//     const optimizeUrl = cloudinary.url('shoes', {
//         fetch_format: 'auto',
//         quality: 'auto'
//     });
    
//     console.log(optimizeUrl);
    
//     // Transform the image: auto-crop to square aspect_ratio
//     const autoCropUrl = cloudinary.url('shoes', {
//         crop: 'auto',
//         gravity: 'auto',
//         width: 500,
//         height: 500,
//     });
    
//     console.log(autoCropUrl);    
// })();


import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'

cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET 
    });

    export const uploadonCLoudinary=async (filepath)=>{
        try{
            if(!filepath){
                throw Error("Could not file in the path given")

            }
            const result=await cloudinary.uploader.upload(filepath,{
                resource_type:"auto"
            })
            console.log("File uploaded to cloudinary successfully",result.url)
            fs.unlinkSync(filepath)
            return result
        }
        catch(err){
            if(filepath){

                 fs.unlinkSync(filepath)//remove the locally saved file from files if the upload fails
            }
           
            console.log("Error occured while uploading a file",err)
        }

    }