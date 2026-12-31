const { productModel } = require("../models/productModel");
const { supplierModel } = require("../models/supplierModel");
const { orderModel } = require("../models/orderModel");

function parseSearchParams(query) {
    const rawQuery = typeof query.searchQuery === "string" ? query.searchQuery.trim() : "";
    const parsedPage = parseInt(query.page, 10);
    const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const parsedLimit = parseInt(query.limit, 10);
    const limit = Number.isNaN(parsedLimit) || parsedLimit < 1 ? 10 : Math.min(parsedLimit, 50);
    return { rawQuery, skip: (page - 1) * limit, limit };
}

exports.searchProducts = async function (req, res) {
    try {
        const { rawQuery, skip, limit } = parseSearchParams(req.query);
        if (!rawQuery) {
            return res.status(400).json({ success: false, message: "searchQuery is required" });
        }
        const products = await productModel
            .find({ $text: { $search: rawQuery.toLowerCase() }, isDeleted: false })
            .skip(skip)
            .limit(limit)
            .exec();
        res.status(200).json({
            success: true,
            data: products
        });
    } catch (e) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: e.message
        });
    }
};

exports.searchSuppliers = async function (req, res) {
    try {
        const { rawQuery, skip, limit } = parseSearchParams(req.query);
        if (!rawQuery) {
            return res.status(400).json({ success: false, message: "searchQuery is required" });
        }
        const suppliers = await supplierModel
            .find({ $text: { $search: rawQuery.toLowerCase() }, isDeleted: false })
            .skip(skip)
            .limit(limit)
            .exec();
        res.status(200).json({
            success: true,
            data: suppliers
        });
    } catch (e) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: e.message
        });
    }
};

exports.searchOrders = async function (req, res) {
    try {
        const { rawQuery, skip, limit } = parseSearchParams(req.query);
        if (!rawQuery) {
            return res.status(400).json({ success: false, message: "searchQuery is required" });
        }
        const orders = await orderModel
            .find({ $text: { $search: rawQuery.toLowerCase() } })
            .skip(skip)
            .limit(limit)
            .exec();
        res.status(200).json({
            success: true,
            data: orders
        });
    } catch (e) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error: e.message
        });
    }
};