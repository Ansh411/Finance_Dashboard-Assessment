const {
    createRecord,
    getAllRecords,
    getRecordById,
    updateRecord,
    softDeleteRecord
} = require("../services/recordService");
const { validationResult } = require("express-validator");

const create = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { amount, type, category, record_date, description } = req.body;
        const created_by = req.user.id;

        const record = await createRecord({
            amount,
            type,
            category,
            record_date,
            description,
            created_by
        });

        return res.status(201).json({
            success: true,
            message: "Record created successfully.",
            data: record
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const getAll = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { type, category, search, startDate, endDate } = req.query;

        const result = await getAllRecords({
            page,
            limit,
            type,
            category,
            search,
            startDate,
            endDate
        });

        return res.status(200).json({
            success: true,
            message: "Records fetched successfully.",
            data: result.records,
            pagination: result.pagination
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const getById = async (req, res) => {
    try {
        const { id } = req.params;
        const record = await getRecordById(id);

        return res.status(200).json({
            success: true,
            message: "Record fetched successfully.",
            data: record
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const update = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { id } = req.params;
        const { amount, type, category, record_date, description } = req.body;

        const record = await updateRecord(id, {
            amount,
            type,
            category,
            record_date,
            description
        });

        return res.status(200).json({
            success: true,
            message: "Record updated successfully.",
            data: record
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

const softDelete = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await softDeleteRecord(id);

        return res.status(200).json({
            success: true,
            message: result.message
        });

    } catch (err) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = { create, getAll, getById, update, softDelete };