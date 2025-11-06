const dbConfig = require("./config/db.config.js");
const { Sequelize, DataTypes } = require("sequelize");

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
    host: dbConfig.HOST,
    dialect: dbConfig.dialect,
    pool: {
        max: dbConfig.pool.max,
        min: dbConfig.pool.min,
        acquire: dbConfig.pool.acquire,
        idle: dbConfig.pool.idle,
    },
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

sequelize
    .authenticate()
    .then(() => {
        console.log("Database connection has been established successfully.");
    })
    .catch((err) => {
        console.error("Unable to connect to the database:", err);
    });

//?----------------------data models-----------------?//

db.User = require("./models/user.model.js")(sequelize, DataTypes);
db.Category = require("./models/category.model.js")(sequelize, DataTypes);
db.Product = require("./models/product.model.js")(sequelize,DataTypes)

db.Category.hasMany(db.Product, { foreignKey: "categoryId", onDelete: "CASCADE" });
db.Product.belongsTo(db.Category, { foreignKey: "categoryId" });


module.exports = db;
