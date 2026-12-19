import express from "express";
import cors from "cors";

export function createApp(Bread, { clientUrl } = {}) {
    const app = express();

    app.use(cors({ origin: clientUrl }));
    app.use(express.json());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // Get all bread, with optional filters
    app.get("/api/bread", async (req, res, next) => {
        try {
            const filter = {};

            if (req.query.status !== undefined) {
                filter.status = req.query.status;
            }

            if (req.query.inStock !== undefined) {
                filter.inStock = req.query.inStock === "true";
            }

            const bread = await Bread.find(filter).sort({
                createdAt: -1,
            });

            res.json(bread);
        } catch (error) {
            next(error);
        }
    });

    // Get a single bread
    app.get("/api/bread/:id", async (req, res, next) => {
        try {
            const bread = await Bread.findById(req.params.id);

            if (!bread) {
                return res.status(404).json({
                    error: "Bread not found",
                });
            }

            res.json(bread);
        } catch (error) {
            next(error);
        }
    });

    // Create bread using only allowed fields
    app.post("/api/bread", async (req, res, next) => {
        try {
            const { name, price, status, inStock } = req.body;

            const bread = await Bread.create({
                name,
                price,
                status,
                inStock,
            });

            res.status(201).json(bread);
        } catch (error) {
            next(error);
        }
    });

    // Update bread stock
    app.patch("/api/bread/:id/stock", async (req, res, next) => {
        try {
            const bread = await Bread.findByIdAndUpdate(
                req.params.id,
                { inStock: req.body.inStock },
                { new: true, runValidators: true }
            );

            if (!bread) {
                return res.status(404).json({
                    error: "Bread not found",
                });
            }

            res.json(bread);
        } catch (error) {
            next(error);
        }
    });

    // Delete bread
    app.delete("/api/bread/:id", async (req, res, next) => {
        try {
            const bread = await Bread.findByIdAndDelete(
                req.params.id
            );

            if (!bread) {
                return res.status(404).json({
                    error: "Bread not found",
                });
            }

            res.status(204).end();
        } catch (error) {
            next(error);
        }
    });

    // Handle unknown routes
    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found",
        });
    });

    // Central error-handling middleware
    app.use((error, req, res, next) => {
        if (error.name === "CastError") {
            return res.status(400).json({
                error: "Invalid id",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                error: error.message,
            });
        }

        if (
            error.type === "entity.parse.failed" ||
            (error instanceof SyntaxError && error.status === 400)
        ) {
            return res.status(400).json({
                error: "Invalid JSON",
            });
        }

        res.status(500).json({
            error: "Server error",
        });
    });

    return app;
}