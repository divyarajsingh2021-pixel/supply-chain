const { client } = require("../db/connectRedis");

exports.pagination = (model) => {
    return async (req, res, next) => {
        await client.set("productUpadated", "true");
        await client.set("supplierUpdated", "true");
        await client.set("orderUpdated", "true");
        const order = req.query.order;
        const parsedPage = parseInt(req.query.page, 10);
        const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
        const parsedLimit = parseInt(req.query.limit, 10);
        const limit = Number.isNaN(parsedLimit) || parsedLimit < 1 ? 10 : Math.min(parsedLimit, 20);

        try {
            const totalDocs = (model.modelName === "Order")
                ? await model.countDocuments({}).exec()
                : await model.countDocuments({ isDeleted: false }).exec();
            const totalPages = Math.ceil(totalDocs / limit);
            const currentPage = totalPages === 0 ? 0 : Math.min(page, totalPages);
            const startIndex = currentPage > 0 ? (currentPage - 1) * limit : 0;

            if (!order) {
                const docs = (model.modelName === "Order")
                    ? await model.find().skip(startIndex).limit(limit).populate("product_id").exec()
                    : await model.find({ isDeleted: false }).skip(startIndex).limit(limit).exec();
                req.paginatedResults = {
                    success: true,
                    message: "Products fetched successfully",
                    data: docs,
                    totalDocs,
                    currentPage,
                    totalPages,
                };
            } else {
                const docs = (model.modelName === "Order")
                    ? await model.find().populate("product_id").exec()
                    : await model.find({ isDeleted: false }).exec();
                req.paginatedResults = {
                    success: true,
                    message: `${model.modelName} records fetched successfully`,
                    data: docs
                };
            }
            next();
        } catch (err) {
            res.status(500).json({
                success: false,
                message: "Error retrieving products",
                error: err.message
            });
        }
    };
};