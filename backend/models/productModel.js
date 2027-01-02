const {mongoose} = require("../db/connectDB");

const productSchema = mongoose.Schema({
        name:{
            type:String,
            required:true
        },
        sku:{
            type:String,
            required:true,
            unique:true
        },
        description:{
            type:String,
            required:true
        },
        price:{
            type:Number,
            required:true
        },
        current_stock:{
            type:Number,
            required:true
        },
        reorder_level:{
            type:Number,
            required:true,
        },
        supplier_id:{
            type:mongoose.Schema.Types.ObjectId,
            required:true,
            ref:"Supplier"
        },
        stock:{
            type:Number,
            default:function(){return this.current_stock}
        },
        isDeleted:{
            type:Boolean,
            default:false
        }
    }
)

productSchema.index({ name: 'text', description: 'text', sku: 'text'});

const productModel = mongoose.model("Product",productSchema);

module.exports = {productModel}