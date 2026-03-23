let userModel = require('../schemas/users');
let roleModel = require('../schemas/roles');
let bcrypt = require('bcrypt');
let exceljs = require('exceljs');
let mailHandler = require('../utils/sendMailHandler');
let crypto = require('crypto');

module.exports = {
    importUsers: async function(req, res, next) {
        if (!req.file) return res.status(400).send({ message: "No file uploaded" });
        try {
            const workbook = new exceljs.Workbook();
            await workbook.xlsx.readFile(req.file.path);
            const worksheet = workbook.worksheets[0];
            let userRole = await roleModel.findOne({ name: 'user' });
            if (!userRole) {
                userRole = new roleModel({ name: 'user' });
                await userRole.save();
            }
            let usersAdded = [];
            let rows = worksheet.getSheetValues(); // 1-indexed, empty cells are undefined
            for (let i = 2; i < rows.length; i++) {
                let row = rows[i];
                if (!row) continue;
                let username = row[1];
                let email = row[2];
                if (username && email) {
                    let textUsername = String(username).trim();
                    let textEmail = String(email).trim();
                    let generatedPassword = crypto.randomBytes(8).toString('hex');
                    let newUser = new userModel({
                        username: textUsername, email: textEmail,
                        password: generatedPassword, role: userRole._id
                    });
                    try {
                        await newUser.save();
                        await mailHandler.sendPasswordMail(textEmail, textUsername, generatedPassword);
                        usersAdded.push({ username: textUsername, email: textEmail });
                    } catch (e) {
                         console.log("Error saving user:", textUsername, e.message);
                    }
                }
            }
            res.send({ message: "Import successful", usersCount: usersAdded.length, users: usersAdded });
        } catch (error) {
            res.status(500).send({ message: "Error parsing Excel", error: error.message });
        }
    },
    CreateAnUser: async function (username, password, email, role, session,
        avatarUrl, fullName, status, loginCount
    ) {
        let newUser = new userModel({
            username: username,
            password: password,
            email: email,
            role: role,
            avatarUrl: avatarUrl,
            fullName: fullName,
            status: status,
            loginCount: loginCount
        })
        await newUser.save({session});
        return newUser;
    },
    QueryByUserNameAndPassword: async function (username, password) {
        let getUser = await userModel.findOne({ username: username });
        if (!getUser) {
            return false;
        }
        if (bcrypt.compareSync(password, getUser.password)) {
            return getUser;
        }
        return false;

    },
    FindUserById: async function (id) {
        return await userModel.findOne({
            _id: id,
            isDeleted: false
        }).populate('role')
    }, FindUserById: async function (id) {
        return await userModel.findOne({
            _id: id,
            isDeleted: false
        }).populate('role')
    },
    FindUserByEmail: async function (email) {
        return await userModel.findOne({
            email: email,
            isDeleted: false
        })
    },
    FindUserByToken: async function (token) {
        let user = await userModel.findOne({
            forgotpasswordToken: token,
            isDeleted: false
        })
        if (!user || user.forgotpasswordTokenExp < Date.now()) {
            return false
        }
        return user
    }
}