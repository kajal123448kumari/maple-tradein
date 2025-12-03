import { Sequelize } from "sequelize";
import config from "../config/index.js";

const sequelize = new Sequelize({
  database: config.db_name,
  username: config.db_user,
  password: config.db_password,
  dialect: "mysql",
  host: config.db_host,
  port: 3306,
});

export const dbConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log("DB connected");
  } catch (error) {
    console.error("DB not connected", error.message);
  }
};
export default dbConnection ;
export {sequelize};
