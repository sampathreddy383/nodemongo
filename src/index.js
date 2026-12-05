import mongoose from 'mongoose'
import { DB_name } from './constants.js';
import { connectDB } from './db/index.js';
import dotenv from 'dotenv'
import http from 'http'

const server=http.createServer((req,res)=>{})
dotenv.config({
    path:'./env'
})

server.listen(`${process.env.PORT}`,()=>console.log("Server started at 3000"))



connectDB()


/*
import express from 'express'

const app=express()

;(async()=>{
    try{
    await mongoose.connect(`${process.env.MONGODB_URL}/${DB_name}`)
    app.on("error",(error)=>{
        console.log("error",error)
        throw error
    })
    app.listen(`${process.env.PORT}`,()=>{
        console.log(`App started listening on ${process.env.PORT}`)
    })
    }
    catch(err){
    console.log(err)

    }
})()
    */