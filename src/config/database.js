// const mongoose = require('mongoose');
// require('dotenv').config();
 
 
// const connectDB = async () => {
//   try {
//     const uri = process.env.MONGODB_URI;
//     if (!uri) throw new Error('MONGODB_URI not set in .env file');
 
//     mongoose.set('strictQuery', true);
 
//     await mongoose.connect(uri, {
//       autoIndex: true, // automatically build indexes
//     });
 
//     console.log('[db] MongoDB connected successfully');
//   } catch (error) {
//     console.error('[db] MongoDB connection error:', error.message);
//     process.exit(1); // Exit process with failure
//   }
// };
 
// module.exports = connectDB;
 
 











// //This file establishes a connection between your Node.js app and your MySQL database using Sequelize,
// //  a promise-based ORM (Object-Relational Mapping) for Node.js.

const { Sequelize } = require('sequelize');//Importing the Sequelize class to create a database instance.
require('dotenv').config();//Loads your .env file so you can use environment variables like DB_NAME

const sequelize = new Sequelize(//	Creates a Sequelize instance using credentials from .env
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',//The dialect option tells Sequelize which type of database you're using.
    // logging: console.log
    logging: false//This controls whether Sequelize should print raw SQL queries to the console when they are executed.
    // for testing it will be true or production it should be false
  }
);

module.exports = sequelize;

