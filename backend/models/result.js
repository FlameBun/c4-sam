/**
 * A utility class for standardizing API responses.
 * Provides methods for sending success and failure responses.
 */
export default class Result {
    static success(res, code=200, message="Success", data=null) {
        return res.status(code).json({ code, message, data });
    }

    static failure(res, code=500, message="Internal Server Error", data=null) {
        return res.status(code).json({ code, message, data });
    }
};
