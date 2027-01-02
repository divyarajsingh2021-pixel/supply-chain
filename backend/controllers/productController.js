const { client } = require("../db/connectRedis");
const { productSchema } = require("../middlewares/validationSchema");
const { productModel } = require("../models/productModel");
const {productSupplierModel} = require("../models/productSupplierModel");
const {stockValueHistoryModel} = require("../models/reportingModels");
const { supplierModel } = require("../models/supplierModel");
(async ()=>{
    try{
        await client.set("productUpadated","true");
    }catch(e){
        console.log(e);
    }
    })();
const UpdatestockValueHistory = async (quantity) => {
    const latestStockValueHistory = await stockValueHistoryModel.find({}).sort({ _id: -1 });
    const prevStock = latestStockValueHistory.length > 0 ? latestStockValueHistory[0].total_stock_value : 0;
    const newStockValueHistory = new stockValueHistoryModel({ total_stock_value: Number(prevStock) + Number(quantity) });
    await newStockValueHistory.save();
};

exports.createProduct = async (req,res)=>{
    try{
        await client.set("productUpadated","true");
        const {name, sku, description, price, current_stock, reorder_level,supplier_id} = req.body;
        await productSchema.validateAsync({name, sku, description, price, current_stock, reorder_level,supplier_id})
        const newProduct = new productModel({name, sku, description, price, current_stock, reorder_level,supplier_id});
        await newProduct.save();
        const newProductSupplier = new productSupplierModel({product_id:newProduct._id,supplier_id})
        await newProductSupplier.save();
        await supplierModel.updateOne({_id:supplier_id},{ $push: {productsSupplied:newProduct._id}});
        await client.set("supplierUpdated","true")
        await UpdatestockValueHistory(current_stock);

        res.status(201).json({
            success:true,
            message:"created a product successfully"
        })
    }catch(error){
        if (error.isJoi) {
            return res.status(400).json({
                success:false,
                message:error.message
            })
        }
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

exports.getAllProducts = async (req,res)=>{
    try{

        async function getProducts(){
            const allProducts = req.paginatedResults;
                client.setEx("products",3600,JSON.stringify(allProducts));
                await client.set("productUpadated","false");
                res.status(200).json({
                    success:true,
                    data:allProducts
                });
        }

        if((await client.get("productUpadated"))=="true"){
            await getProducts();
            return
        }else{
            const redis_allProducts = await client.get("products");
            if(redis_allProducts!==null){
                res.status(200).json({
                    success:true,
                    data:JSON.parse(redis_allProducts)
                });
            }else{
                await getProducts();
                return
            }
        }
    }catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

exports.updateProduct = async (req,res)=>{
    try{

        await client.set("productUpadated","true");
        const id = req.query.id;
        const {name, sku, description, price, current_stock, reorder_level,supplier_id} = req.body;

        const updateObj = {};
        if (name !== undefined) updateObj.name = name;
        if (sku !== undefined) updateObj.sku = sku;
        if (description !== undefined) updateObj.description = description;
        if (price !== undefined) updateObj.price = price;
        if (current_stock !== undefined) updateObj.current_stock = current_stock;
        if (reorder_level !== undefined) updateObj.reorder_level = reorder_level;
        if (supplier_id !== undefined) updateObj.supplier_id = supplier_id;

        await productSchema.validateAsync(updateObj)
        
        const product = await productModel.findById(id);
        if (!product) {
            return res.status(404).json({
                success:false,
                message:"cannot find the product"
            })
        }
        if (current_stock !== undefined && current_stock - product.current_stock) {
            await UpdatestockValueHistory(current_stock - product.current_stock);
        }
        
        await productModel.updateOne({_id:id},updateObj);
        res.status(200).json({
            success: true,
            message: "Product updated successfully"
        });

    }catch(error){
        if (error.isJoi) {
            return res.status(400).json({
                success:false,
                message:error.message
            })
        }
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

exports.deleteProduct = async (req,res)=>{
    try{
        
        await client.set("productUpadated","true");
        const id = req.query.id;
        const product = await productModel.findById(id);
        if (!product) {
            return res.status(404).json({
                success:false,
                message:"cannot find the product"
            })
        }

        await UpdatestockValueHistory((-1 * product.current_stock));

        const supplier_id = product.supplier_id
        product.isDeleted = true
        await product.save()
        await supplierModel.updateOne(
            { _id: supplier_id },
            { $pull: { productsSupplied: product._id } }
        );

        await client.set("supplierUpdated","true");

        res.status(200).json({
            success:true,
            message:"successfully deleted the product"
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
}

