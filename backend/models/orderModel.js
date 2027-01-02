const {mongoose} = require("../db/connectDB");

const orderSchema = mongoose.Schema({
        product_id:{
            type:mongoose.Schema.Types.ObjectId,
            ref:'Product',
            required:true
        },
        quantity:{
            type:Number,
            required:true,
        },
        order_date:{
            type:Date,
            required:true,
            default:Date.now
        },
        status:{
            type:String,
            enum:["Pending","Completed","Cancelled"],
            default:"Pending"
        }
    }
)

orderSchema.index({status:"text"});

const orderModel = mongoose.model("Order",orderSchema);

module.exports = {orderModel}