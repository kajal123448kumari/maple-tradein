import express from "express"
import dbConnection from "./utils/db/index.js"
import router from "./routes/index.js";
import cors from "cors";
const app = express()
dbConnection();

app.use(express.json())
app.use(cors())
app.get("/",(req,res)=>{
    res.send("Hello world!")
})
app.use(router)

app.listen(3000,()=>{
    console.log("Server is listening on port ,",3000);
})
