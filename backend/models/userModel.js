const {mongoose} = require("../db/connectDB");
const bcrypt = require("bcrypt");

const userSchema = mongoose.Schema({
        username:{
            type:String,
            required:true,
            unique: true
        },
        password:{
            type:String,
            required:true
        },
        role:{
            type:String,
            required:true,
            enum:["Admin","user"],
            default:"user"
        }
    }
)
const hashPassword = async function(){
    if (!this.isModified("password")) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password,salt);
}
userSchema.pre("save",hashPassword);

const userModel = mongoose.model("User",userSchema);

const checkPassword = async function (name,pswd){
    const user = await userModel.find({username:name});
    if(!user[0]){
        return false;
    }else{
        return await bcrypt.compare(pswd,user[0].password);
    }
}
module.exports = {userModel,checkPassword}