/**
 * A utility class for standardizing API responses.
 * Provides methods for sending success and failure responses.
 */
export default class Result {
    static success(res, data = null) {
        return res.status(200).json({ code: 200, message: "Success", data });
    }

    static success(res, code, message, data = null) {
        return res.status(code).json({ code, message, data });
    }

    static success(res) {
        return res.status(200).json({ code: 200, message: "Success", data: null });
    }

    static failure(res, code, message, data = null) {
        return res.status(code).json({ code, message, data });
    }
};
