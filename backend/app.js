const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const path = require('path');

require("dotenv").config();

const authRoutes = require("./routes/auth.route");
const categoryRoutes = require("./routes/category.route")
const productRoutes = require("./routes/product.route")

const app = express();

const allowedOrigins = [
    "http://localhost:4200",
];

var corsOptions = {
    origin: allowedOrigins,
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Origin",
        "x-access-token",
        "X-Requested-With",
        "Accept",
    ],
    methods: ["GET", "PUT", "POST", "DELETE", "PATCH", "OPTIONS"],
    credentials: true,
    optionsSuccessStatus: 200,
};


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(bodyParser.json());


const db = require('./index')
// db.sequelize.sync({ force: false, alter: true }).then(() => {
//     console.log("Altered Schema");
// });

app.get("/", (req, res) => {
    res.json({ message: "TEST NODEJS POSTGRESQL APPLICATION ICHECK" });
});

//routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes)
app.use("/api/products", productRoutes)

// set port, listen for requests
const PORT = process.env.PORT;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`server is running on port ${PORT}`);
});