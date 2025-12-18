import dotenv from "dotenv"
dotenv.config()

const config = {
    db_host : process.env.DB_HOST,
    db_name:process.env.DB_NAME,
    db_user:process.env.DB_USER,
    db_password:process.env.DB_PASSWORD,
    email_user : process.env.EMAIL_USER,
    email_password : process.env.EMAIL_PASSWORD
}

export default config;