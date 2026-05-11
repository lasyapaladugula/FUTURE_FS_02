const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./User");
const nodemailer =
    require("nodemailer");
const app = express();

app.use(cors());
app.use(express.json());
// EMAIL TRANSPORTER

const transporter =
    nodemailer.createTransport({

        service: "gmail",

        auth: {

            user: "YOUR_EMAIL@gmail.com",

            pass: "YOUR_APP_PASSWORD"

        }

    });
// ==========================
// CONNECT MONGODB
// ==========================

mongoose.connect("mongodb://127.0.0.1:27017/crmDB")

.then(() => {

    console.log("MongoDB Connected");

})

.catch((error) => {

    console.log(error);

});

// ==========================
// CREATE DEFAULT ADMIN
// ==========================

async function createAdmin(){

    const adminExists =
        await User.findOne({

            email: "admin@gmail.com"

        });

    if(!adminExists){

        const hashedPassword =
            await bcrypt.hash("admin123", 10);

        const admin =
            new User({

                email: "admin@gmail.com",

                password: hashedPassword

            });

        await admin.save();

        console.log("Default Admin Created");

    }

}

createAdmin();

// ==========================
// LEAD SCHEMA
// ==========================

const leadSchema = new mongoose.Schema({

    name: String,

    email: String,

    status: String,

    notes: String

});

// ==========================
// LEAD MODEL
// ==========================

const Lead = mongoose.model("Lead", leadSchema);

// ==========================
// GET LEADS
// ==========================

app.get("/leads", async (req, res) => {

    const leads = await Lead.find();

    res.json(leads);

});

// ==========================
// ADD LEAD
// ==========================

  app.post("/leads", async (req, res) => {

    const newLead =
        new Lead(req.body);

    await newLead.save();

    // SEND EMAIL

    const mailOptions = {

        from: "YOUR_EMAIL@gmail.com",

        to: "YOUR_EMAIL@gmail.com",

        subject: "New Lead Added",

        text:
        `Lead Name: ${req.body.name}
         Email: ${req.body.email}
         Status: ${req.body.status}`

    };

    transporter.sendMail(

        mailOptions,

        (error, info) => {

            if(error){

                console.log(error);

            }

            else{

                console.log(
                    "Email Sent"
                );

            }

        }

    );

    res.json({

        message: "Lead Added"

    });

});

// ==========================
// DELETE LEAD
// ==========================

app.delete("/leads/:email", async (req, res) => {

    await Lead.deleteOne({

        email: req.params.email

    });

    res.json({

        message: "Lead Deleted"

    });

});

// ==========================
// LOGIN
// ==========================

app.post("/login", async (req, res) => {

    const { email, password } = req.body;

    const user =
        await User.findOne({ email });

    if(!user){

        return res.json({

            message: "User Not Found"

        });

    }

    const isMatch =
        await bcrypt.compare(
            password,
            user.password
        );

    if(!isMatch){

        return res.json({

            message: "Invalid Password"

        });

    }

    const token = jwt.sign(

        { email: user.email },

        "secretkey",

        { expiresIn: "1h" }

    );

    res.json({

        message: "Login Successful",

        token

    });

});

// ==========================
// SERVER
// ==========================

const PORT = 5000;

app.listen(PORT, () => {

    console.log(`Server running on ${PORT}`);

});