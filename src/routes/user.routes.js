import {Router} from 'express'
import { loginUser, 
    logoutUser, 
    registerUser,
     refreshAccessToken, 
     changeCurrentPassword, 
     getCurrentUser, 
     updateAccountDetails, 
     updateuseravatar, 
     updateusercoverimage, 
     getUserChannelProfile, 
     getWatchHistory } from '../controllers/user.controller.js'
import {upload} from '../middleware/multer.middleware.js'
import { verifyJwt } from '../middleware/auth.middleware.js'
const router=Router()

router.route('/register').post(
    upload.fields([
        {
        name:"avatar",
        maxCount:1
        },
        {name:"coverimage",
        maxCount:1
        }
    ])
    ,registerUser)

router.route('/login').post(
    loginUser
)    

//secured routes
router.route('/logout').post(verifyJwt,logoutUser)
router.route('/refresh-token').post(refreshAccessToken)
router.route('/change-password').post(verifyJwt,changeCurrentPassword)
router.route('/current-user').get(verifyJwt,getCurrentUser)
router.route('/update-account').patch(verifyJwt,updateAccountDetails)
router.route('/update-avatar').patch(verifyJwt,
    upload.single("avatar"),
    updateuseravatar
)
router.route('/update-coverimage').post(verifyJwt,
    upload.single("coverImage"),
    updateusercoverimage
)
router.route('/getchannelprofile/:username').get(verifyJwt,getUserChannelProfile)
router.route('/getwatchhistory').get(verifyJwt,getWatchHistory)
export default router